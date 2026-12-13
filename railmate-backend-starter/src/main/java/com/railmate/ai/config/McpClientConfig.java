
package com.railmate.ai.config;

import dev.langchain4j.invocation.InvocationParameters;
import dev.langchain4j.mcp.client.McpCallContext;
import dev.langchain4j.mcp.client.McpClient;
import dev.langchain4j.mcp.client.McpHeadersSupplier;
import dev.langchain4j.mcp.McpToolProvider;
import dev.langchain4j.mcp.client.DefaultMcpClient;
import dev.langchain4j.mcp.client.transport.http.StreamableHttpMcpTransport;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Map;

@Configuration
public class McpClientConfig {

    @Bean
    public McpClient mcpClient() {

        McpHeadersSupplier headersSupplier = callContext -> {

            if (callContext == null || callContext.invocationContext() == null) {
                return Map.of();
            }

            InvocationParameters parameters =
                    callContext.invocationContext().invocationParameters();

            String authorizationHeader =
                    parameters.get("authorizationHeader");

            if (authorizationHeader == null || authorizationHeader.isBlank()) {
                return Map.of();
            }

            return Map.of("Authorization", authorizationHeader);
        };

        StreamableHttpMcpTransport transport =
                StreamableHttpMcpTransport.builder()
                        .url("http://localhost:8081/mcp")
                        .customHeaders(headersSupplier)
                        .logRequests(true)
                        .logResponses(true)
                        .build();

        return DefaultMcpClient.builder()
                .key("railmate-backend")
                .transport(transport)
                .build();
    }

    @Bean
    public McpToolProvider mcpToolProvider(McpClient mcpClient) {

        // 3. Discover MCP tools and expose them to LangChain4j
        return McpToolProvider.builder()
                .mcpClients(mcpClient)
                .build();
    }
}
