
package com.railmate.railmate_mcp_server.tool;

import com.railmate.railmate_mcp_server.client.RailmateBackendClient;
import io.modelcontextprotocol.server.McpServerFeatures.SyncToolSpecification;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.Map;

import static io.modelcontextprotocol.spec.McpSchema.*;
import io.modelcontextprotocol.common.McpTransportContext;

@Component
public class UserBookingsMcpTool {

    private final RailmateBackendClient backendClient;
    private final ObjectMapper objectMapper;

    public UserBookingsMcpTool(
            RailmateBackendClient backendClient,
            ObjectMapper objectMapper
    ) {
        this.backendClient = backendClient;
        this.objectMapper = objectMapper;
    }

    public SyncToolSpecification specification() {

        Map<String, Object> properties = Map.of();

        JsonSchema inputSchema = new JsonSchema(
                "object",
                properties,
                List.of(),
                false,
                null,
                null
        );

        Tool tool = Tool.builder()
                .name("getUserBookings")
                .description("Get all railway bookings belonging to the currently authenticated user.")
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

                        List<Map<String, Object>> bookings =
                                backendClient.getUserBookings( authorizationHeader);

                        String json = bookings.isEmpty()
                                ? "No bookings found for this user."
                                : objectMapper.writeValueAsString(bookings);

                        return CallToolResult.builder()
                                .content(List.of(new TextContent(json)))
                                .isError(false)
                                .build();

                    } catch (RestClientException exception) {
                        return CallToolResult.builder()
                                .content(List.of(
                                        new TextContent(
                                                "Unable to retrieve user bookings: "
                                                        + exception.getMessage()
                                        )
                                ))
                                .isError(true)
                                .build();

                    } catch (IllegalArgumentException exception) {
                        return CallToolResult.builder()
                                .content(List.of(
                                        new TextContent(exception.getMessage())
                                ))
                                .isError(true)
                                .build();
                    }catch (JacksonException exception) {
                        return CallToolResult.builder()
                                .content(List.of(
                                        new TextContent("Unable to process user bookings.")
                                ))
                                .isError(true)
                                .build();
                    }
                })
                .build();
    }
}
