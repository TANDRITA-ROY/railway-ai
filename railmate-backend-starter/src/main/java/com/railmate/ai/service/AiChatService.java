
package com.railmate.ai.service;

import com.railmate.dto.BookingCancellationPreparationResponse;
import com.railmate.dto.BookingPreparationResponse;
import com.railmate.dto.TrainSearchResponse;

import dev.langchain4j.model.ollama.OllamaChatModel;
import dev.langchain4j.service.Result;
import dev.langchain4j.service.tool.ToolExecution;
import dev.langchain4j.invocation.InvocationParameters;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

import java.util.Arrays;
import java.util.List;

@Service
public class AiChatService {

    private static final Logger log =
            LoggerFactory.getLogger(AiChatService.class);

    private final OllamaChatModel chatModel;
    private final RailwayAssistant railwayAssistant;
    private final TrainSearchResultContext trainResultContext;
    private final BookingPreparationResultContext bookingResultContext;
    private final CancellationPreparationResultContext cancellationPreparationResultContext;
    private final ObjectMapper objectMapper;

    public AiChatService(
            OllamaChatModel chatModel,
            RailwayAssistant railwayAssistant,
            TrainSearchResultContext trainResultContext,
            BookingPreparationResultContext bookingResultContext,
            CancellationPreparationResultContext cancellationPreparationResultContext,
            ObjectMapper objectMapper
    ) {
        this.chatModel = chatModel;
        this.railwayAssistant = railwayAssistant;
        this.trainResultContext = trainResultContext;
        this.bookingResultContext = bookingResultContext;
        this.cancellationPreparationResultContext =
                cancellationPreparationResultContext;
        this.objectMapper = objectMapper;
    }

    // Existing direct Qwen chat
    public String chat(String message) {
        return chatModel.chat(message);
    }

    // Chat with LangChain4j tool calling
    public AssistantChatResult chatWithTools(
            String message,
            String conversationId,
            String authorizationHeader
    ) {
        try {
            // Get the assistant response and executed tool details
            InvocationParameters invocationParameters =
                    InvocationParameters.from("authorizationHeader", authorizationHeader);

            Result<String> result = railwayAssistant.chat(
                    conversationId,
                    message,
                    invocationParameters
            );

            // Small local models sometimes return an empty message without
            // calling any tool. Nothing has run yet, so retrying is safe.
            if (isEmptyReply(result)) {
                log.warn("Empty model reply with no tool calls. Retrying once.");
                result = railwayAssistant.chat(
                        conversationId,
                        message,
                        invocationParameters
                );
            }

            log.info("========== AI CHAT DEBUG ==========");

            log.info("Assistant response: {}", result.content());

            log.info(
                    "Executed tool names: {}",
                    result.toolExecutions()
                            .stream()
                            .map(toolExecution -> toolExecution.request().name())
                            .toList()
            );

            log.info("===================================");

            String answer = result.content();

            // Extract structured train data from the MCP tool execution
            List<TrainSearchResponse> trains =
                    extractTrainSearchResults(result);

            // Existing booking preparation handling
            // Extract structured booking preparation data from MCP
            BookingPreparationResponse pendingBooking =
                    extractBookingPreparationResult(result);

            // Fallback to the old context while the direct tool is still available
            if (pendingBooking == null) {
                pendingBooking = bookingResultContext.getResult();
            }

            // Existing cancellation preparation handling
            BookingCancellationPreparationResponse pendingCancellation =
                    extractCancellationPreparationResult(result);

            if (pendingCancellation == null) {
                pendingCancellation = cancellationPreparationResultContext.getResult();
            }

            // Never send a null or blank answer to the frontend
            if (answer == null || answer.isBlank()) {
                log.warn(
                        "Blank model reply after processing. Tools executed: {}",
                        result.toolExecutions()
                                .stream()
                                .map(t -> t.request().name())
                                .toList()
                );
                answer = buildFallbackAnswer(
                        result,
                        trains,
                        pendingBooking,
                        pendingCancellation
                );
            }

            return new AssistantChatResult(
                    answer,
                    trains,
                    pendingBooking,
                    pendingCancellation
            );

        } finally {
            // Clear contexts after every request
            trainResultContext.clear();
            bookingResultContext.clear();
            cancellationPreparationResultContext.clear();
        }
    }

    private List<TrainSearchResponse> extractTrainSearchResults(
            Result<String> result
    ) {
        for (ToolExecution toolExecution : result.toolExecutions()) {

            // We only need the searchTrains MCP tool result here
            if ("searchTrains".equals(toolExecution.request().name())) {

                String toolResult = toolExecution.result();

                if (toolResult == null || !toolResult.trim().startsWith("[")) {
                    return List.of();
                }

                try {
                    TrainSearchResponse[] trainArray =
                            objectMapper.readValue(
                                    toolResult,
                                    TrainSearchResponse[].class
                            );

                    return Arrays.asList(trainArray);

                } catch (JacksonException exception) {
                    log.error(
                            "Unable to parse train search result from MCP",
                            exception
                    );
                    return List.of();
                }
            }
        }

        // No searchTrains tool was executed
        return List.of();
    }

    private BookingPreparationResponse extractBookingPreparationResult(
            Result<String> result
    ) {
        for (ToolExecution toolExecution : result.toolExecutions()) {

            // We only need the prepareBooking MCP tool result
            if ("prepareBooking".equals(toolExecution.request().name())) {

                String toolResult = toolExecution.result();

                // A failed tool returns plain text, not JSON
                if (toolResult == null || !toolResult.trim().startsWith("{")) {
                    return null;
                }

                try {
                    return objectMapper.readValue(
                            toolResult,
                            BookingPreparationResponse.class
                    );

                } catch (JacksonException exception) {
                    log.error(
                            "Unable to parse booking preparation result from MCP",
                            exception
                    );
                    return null;
                }
            }
        }

        // No prepareBooking tool was executed
        return null;
    }


    private BookingCancellationPreparationResponse extractCancellationPreparationResult(
            Result<String> result
    ) {
        for (ToolExecution toolExecution : result.toolExecutions()) {

            // We only need the requestCancellation MCP tool result
            if ("requestCancellation".equals(toolExecution.request().name())) {

                String toolResult = toolExecution.result();

                // A failed tool returns plain text, not JSON
                if (toolResult == null || !toolResult.trim().startsWith("{")) {
                    return null;
                }

                try {
                    return objectMapper.readValue(
                            toolResult,
                            BookingCancellationPreparationResponse.class
                    );

                } catch (JacksonException exception) {
                    log.error(
                            "Unable to parse cancellation preparation result from MCP",
                            exception
                    );
                    return null;
                }
            }
        }

        // No requestCancellation tool was executed
        return null;
    }


    private boolean isEmptyReply(Result<String> result) {
        return (result.content() == null || result.content().isBlank())
                && result.toolExecutions().isEmpty();
    }

    private String buildFallbackAnswer(
            Result<String> result,
            List<TrainSearchResponse> trains,
            BookingPreparationResponse pendingBooking,
            BookingCancellationPreparationResponse pendingCancellation
    ) {
        if (pendingBooking != null) {
            return "I've prepared your booking. Please review the details "
                    + "below and click Confirm Booking.";
        }

        if (pendingCancellation != null) {
            return "I've prepared the cancellation. Please review the details "
                    + "below and click Confirm Cancellation.";
        }

        if (trains != null && !trains.isEmpty()) {
            return "I found " + trains.size() + " train(s) for that route. "
                    + "Please see the results below.";
        }

        // A booking or cancellation tool ran but produced nothing usable
        for (ToolExecution toolExecution : result.toolExecutions()) {
            String tool = toolExecution.request().name();

            if ("prepareBooking".equals(tool)
                    || "requestCancellation".equals(tool)) {

                String reason = extractErrorMessage(toolExecution.result());
                String action = "prepareBooking".equals(tool)
                        ? "prepare that booking"
                        : "prepare that cancellation";

                return reason == null
                        ? "I couldn't " + action + ". Please check the details and try again."
                        : "I couldn't " + action + ": " + reason;
            }
        }

        return "I couldn't process that request. Please try again or rephrase it.";
    }

    // Pulls "message" out of a backend error body such as
    // {"error":"BAD_REQUEST","message":"Journey date cannot be in the past."}
    private String extractErrorMessage(String toolResult) {
        if (toolResult == null) {
            return null;
        }

        java.util.regex.Matcher matcher = java.util.regex.Pattern
                .compile("\"message\"\\s*:\\s*\"([^\"]+)\"")
                .matcher(toolResult);

        return matcher.find() ? matcher.group(1) : null;
    }

    public record AssistantChatResult(
            String response,
            List<TrainSearchResponse> trains,
            BookingPreparationResponse pendingBooking,
            BookingCancellationPreparationResponse pendingCancellation
    ) {}
}
