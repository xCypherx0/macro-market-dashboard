package com.finmonitor.foundation.external;

import java.io.IOException;
import java.math.BigDecimal;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
public class HttpWorldBankApiClient implements WorldBankApiClient {

    private static final Pattern YEAR_PATTERN = Pattern.compile("^(\\d{4})$");
    private static final Pattern MONTH_PATTERN = Pattern.compile("^(\\d{4})M(\\d{2})$");
    private static final Pattern QUARTER_PATTERN = Pattern.compile("^(\\d{4})Q(\\d)$");

    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;
    private final String baseUrl;

    public HttpWorldBankApiClient(
        ObjectMapper objectMapper,
        @Value("${app.world-bank-api-base-url:https://api.worldbank.org/v2}") String baseUrl
    ) {
        this.httpClient = HttpClient.newHttpClient();
        this.objectMapper = objectMapper;
        this.baseUrl = baseUrl;
    }

    @Override
    public CountryMetadata fetchCountry(String countryCode) {
        JsonNode root = getJson(
            "%s/country/%s?format=json".formatted(baseUrl, encode(countryCode.toLowerCase()))
        );

        JsonNode countryNode = root.path(1).path(0);
        if (countryNode.isMissingNode()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "World Bank country not found: " + countryCode);
        }

        return new CountryMetadata(
            countryNode.path("iso2Code").asText(countryCode.toUpperCase()),
            countryNode.path("id").asText(),
            countryNode.path("name").asText(countryCode.toUpperCase()),
            countryNode.path("region").path("value").asText("Unknown")
        );
    }

    @Override
    public List<IndicatorObservation> fetchIndicatorSeries(
        String countryCode,
        String sourceId,
        String indicatorCode,
        String fromPeriod,
        String toPeriod
    ) {
        JsonNode root = getJson(
            "%s/country/%s/indicator/%s?format=json&per_page=2000&source=%s&date=%s:%s".formatted(
                baseUrl,
                encode(countryCode.toLowerCase()),
                encode(indicatorCode),
                encode(sourceId),
                encode(fromPeriod),
                encode(toPeriod)
            )
        );

        List<IndicatorObservation> observations = new ArrayList<>();
        JsonNode rows = root.path(1);
        if (!rows.isArray()) {
            return observations;
        }

        for (JsonNode row : rows) {
            JsonNode valueNode = row.path("value");
            if (valueNode.isMissingNode() || valueNode.isNull()) {
                continue;
            }

            observations.add(new IndicatorObservation(
                row.path("indicator").path("id").asText(indicatorCode),
                row.path("indicator").path("value").asText(indicatorCode),
                parseReferenceDate(row.path("date").asText()),
                new BigDecimal(valueNode.asText())
            ));
        }

        return observations;
    }

    private LocalDate parseReferenceDate(String rawDate) {
        Matcher yearMatcher = YEAR_PATTERN.matcher(rawDate);
        if (yearMatcher.matches()) {
            return LocalDate.of(Integer.parseInt(yearMatcher.group(1)), 1, 1);
        }

        Matcher monthMatcher = MONTH_PATTERN.matcher(rawDate);
        if (monthMatcher.matches()) {
            return LocalDate.of(
                Integer.parseInt(monthMatcher.group(1)),
                Integer.parseInt(monthMatcher.group(2)),
                1
            );
        }

        Matcher quarterMatcher = QUARTER_PATTERN.matcher(rawDate);
        if (quarterMatcher.matches()) {
            int year = Integer.parseInt(quarterMatcher.group(1));
            int quarter = Integer.parseInt(quarterMatcher.group(2));
            int month = switch (quarter) {
                case 1 -> 1;
                case 2 -> 4;
                case 3 -> 7;
                case 4 -> 10;
                default -> throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Unsupported World Bank quarter period: " + rawDate
                );
            };
            return LocalDate.of(year, month, 1);
        }

        throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Unsupported World Bank period: " + rawDate);
    }

    private JsonNode getJson(String url) {
        HttpRequest request = HttpRequest.newBuilder(URI.create(url)).GET().build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "World Bank API returned status " + response.statusCode()
                );
            }

            return objectMapper.readTree(response.body());
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Failed to fetch data from World Bank API", exception);
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Failed to fetch data from World Bank API", exception);
        }
    }

    private String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }
}
