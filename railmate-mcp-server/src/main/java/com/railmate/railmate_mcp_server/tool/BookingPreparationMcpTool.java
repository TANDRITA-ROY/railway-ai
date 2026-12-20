
package com.railmate.railmate_mcp_server.tool;

import com.railmate.railmate_mcp_server.client.RailmateBackendClient;
import io.modelcontextprotocol.server.McpServerFeatures.SyncToolSpecification;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static io.modelcontextprotocol.spec.McpSchema.*;
import io.modelcontextprotocol.common.McpTransportContext;

@Component
public class BookingPreparationMcpTool {

    private final RailmateBackendClient backendClient;
    private final ObjectMapper objectMapper;

    public BookingPreparationMcpTool(
            RailmateBackendClient backendClient,
            ObjectMapper objectMapper
    ) {
        this.backendClient = backendClient;
        this.objectMapper = objectMapper;
    }

    public SyncToolSpecification specification() {

        Map<String, Object> properties = Map.of(
                "trainNumber", Map.of(
                        "type", "string",
                        "description", "Train number, for example 12301"
                ),
                "source", Map.of(
                        "type", "string",
                        "description", "Source station code, for example HWH"
                ),
                "destination", Map.of(
                        "type", "string",
                        "description", "Destination station code, for example PNBE"
                ),
                "journeyDate", Map.of(
                        "type", "string",
                        "description", "Journey date in yyyy-MM-dd format"
                ),
                "coachType", Map.of(
                        "type", "string",
                        "description", "Coach class, for example 3A"
                ),
                "passengers", Map.of(
                        "type", "string",
                        "description", "Passengers as name,age,gender separated by semicolons. "
                                + "Example: Rahul Sharma,30,MALE; Priya Sharma,27,FEMALE"
                )
        );

        JsonSchema inputSchema = new JsonSchema(
                "object",
                properties,
                List.of(
                        "trainNumber",
                        "source",
                        "destination",
                        "journeyDate",
                        "coachType",
                        "passengers"
                ),
                false,
                null,
                null
        );

        Tool tool = Tool.builder()
                .name("prepareBooking")
                .description(
                        "Prepare a railway booking and return its summary and confirmation token. " +
                                "This does NOT create or confirm a booking. " +
                                "The user must explicitly confirm through the frontend."
                )
                .inputSchema(inputSchema)
                .build();

        return SyncToolSpecification.builder()
                .tool(tool)
                .callHandler((exchange, request) -> {
                    McpTransportContext transportContext = exchange.transportContext();

                    String authorizationHeader = transportContext == null
                            ? null
                            : (String) transportContext.get("authorizationHeader");

                    try {
                        Map<String, Object> arguments = request.arguments();

                        String trainNumber = getRequiredString(
                                arguments, "trainNumber"
                        );

                        String source = getRequiredString(
                                arguments, "source"
                        );

                        String destination = getRequiredString(
                                arguments, "destination"
                        );

                        String journeyDate = getRequiredString(
                                arguments, "journeyDate"
                        );

                        String coachType = getRequiredString(
                                arguments, "coachType"
                        );

                        List<Map<String, Object>> passengers =
                                readPassengers(arguments.get("passengers"));

                        if (passengers.isEmpty()) {
                            throw new IllegalArgumentException(
                                    "At least one passenger is required."
                            );
                        }

                        Map<String, Object> backendRequest = Map.of(
                                "trainNumber", trainNumber,
                                "source", source,
                                "destination", destination,
                                "journeyDate", journeyDate,
                                "coachType", coachType,
                                "passengers", passengers
                        );

                        Map<String, Object> response =
                                backendClient.prepareBooking(
                                        backendRequest,
                                        authorizationHeader
                                );

                        if (response.isEmpty()) {
                            throw new IllegalStateException(
                                    "The backend returned an empty preparation response."
                            );
                        }

                        String json =
                                objectMapper.writeValueAsString(response);

                        return CallToolResult.builder()
                                .content(List.of(new TextContent(json)))
                                .isError(false)
                                .build();

                    } catch (IllegalArgumentException |
                             IllegalStateException exception) {

                        return CallToolResult.builder()
                                .content(List.of(
                                        new TextContent(exception.getMessage())
                                ))
                                .isError(true)
                                .build();

                    } catch (RestClientException exception) {

                        return CallToolResult.builder()
                                .content(List.of(
                                        new TextContent(
                                                "Unable to prepare booking: "
                                                        + exception.getMessage()
                                        )
                                ))
                                .isError(true)
                                .build();

                    } catch (JacksonException exception) {

                        return CallToolResult.builder()
                                .content(List.of(
                                        new TextContent(
                                                "Unable to serialize booking preparation response."
                                        )
                                ))
                                .isError(true)
                                .build();
                    }
                })
                .build();
    }

    private String getRequiredString(
            Map<String, Object> arguments,
            String key
    ) {
        Object value = arguments.get(key);

        if (value == null || value.toString().isBlank()) {
            throw new IllegalArgumentException(
                    key + " is required."
            );
        }

        return value.toString().trim();
    }

    private List<Map<String, Object>> readPassengers(Object value) {
        if (value == null || value.toString().isBlank()) {
            throw new IllegalArgumentException("Passengers are required.");
        }

        List<Map<String, Object>> passengers = new ArrayList<>();

        for (String entry : value.toString().split(";")) {
            if (entry.isBlank()) continue;

            String[] parts = entry.split(",");
            if (parts.length != 3) {
                throw new IllegalArgumentException(
                        "Each passenger must be name,age,gender. Got: " + entry.trim());
            }

            int age;
            try {
                age = Integer.parseInt(parts[1].trim());
            } catch (NumberFormatException e) {
                throw new IllegalArgumentException("Passenger age must be a valid integer.");
            }
            if (age <= 0) {
                throw new IllegalArgumentException("Passenger age must be positive.");
            }

            passengers.add(Map.of(
                    "name", parts[0].trim(),
                    "age", age,
                    "gender", parts[2].trim().toUpperCase()
            ));
        }
        return passengers;
    }
}
