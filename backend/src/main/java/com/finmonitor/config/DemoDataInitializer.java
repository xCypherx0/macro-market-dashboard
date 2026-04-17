package com.finmonitor.config;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.finmonitor.entity.model.AlertRule;
import com.finmonitor.entity.model.Country;
import com.finmonitor.entity.model.Indicator;
import com.finmonitor.entity.model.IndicatorValue;
import com.finmonitor.entity.model.ReleaseEvent;
import com.finmonitor.entity.model.User;
import com.finmonitor.entity.model.UserRole;
import com.finmonitor.entity.model.WatchlistItem;
import com.finmonitor.foundation.repository.AlertRuleRepository;
import com.finmonitor.foundation.repository.CountryRepository;
import com.finmonitor.foundation.repository.IndicatorRepository;
import com.finmonitor.foundation.repository.IndicatorValueRepository;
import com.finmonitor.foundation.repository.ReleaseEventRepository;
import com.finmonitor.foundation.repository.UserRepository;
import com.finmonitor.foundation.repository.WatchlistItemRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@Profile("demo")
public class DemoDataInitializer {

    @Bean
    CommandLineRunner seedDemoData(
        UserRepository userRepository,
        CountryRepository countryRepository,
        IndicatorRepository indicatorRepository,
        IndicatorValueRepository indicatorValueRepository,
        ReleaseEventRepository releaseEventRepository,
        WatchlistItemRepository watchlistItemRepository,
        AlertRuleRepository alertRuleRepository,
        PasswordEncoder passwordEncoder
    ) {
        return args -> {
            if (userRepository.count() > 0 || indicatorRepository.count() > 0) {
                return;
            }

            User analyst = userRepository.save(new User(
                "analyst@example.com",
                passwordEncoder.encode("Password123!"),
                "Market Analyst",
                UserRole.ROLE_USER
            ));
            User admin = userRepository.save(new User(
                "admin@example.com",
                passwordEncoder.encode("Admin123!"),
                "Data Administrator",
                UserRole.ROLE_ADMIN
            ));

            Country us = countryRepository.save(new Country("US", "United States", "North America"));
            Country eu = countryRepository.save(new Country("EA", "Euro Area", "Europe"));
            Country uk = countryRepository.save(new Country("UK", "United Kingdom", "Europe"));
            Country cn = countryRepository.save(new Country("CN", "China", "Asia"));

            Indicator cpi = indicatorRepository.save(new Indicator(
                "CPI",
                "Consumer Price Index",
                "Inflation",
                "%",
                "Measures the average price change for a consumer basket and is used as a core inflation gauge."
            ));
            Indicator ppi = indicatorRepository.save(new Indicator(
                "PPI",
                "Producer Price Index",
                "Inflation",
                "%",
                "Tracks changes in prices received by domestic producers and often leads consumer inflation moves."
            ));
            Indicator gdp = indicatorRepository.save(new Indicator(
                "GDP_QOQ",
                "Gross Domestic Product QoQ",
                "Growth",
                "%",
                "Quarter-over-quarter GDP change used to track the pace of economic expansion or contraction."
            ));
            Indicator rate = indicatorRepository.save(new Indicator(
                "RATE",
                "Central Bank Rate",
                "Monetary Policy",
                "%",
                "Headline policy rate used to assess the monetary stance of the major central banks."
            ));
            Indicator pmi = indicatorRepository.save(new Indicator(
                "PMI",
                "Manufacturing PMI",
                "Business Activity",
                "points",
                "Diffusion index reflecting manufacturing business activity and momentum."
            ));

            indicatorValueRepository.save(new IndicatorValue(
                cpi, us, LocalDate.now().minusMonths(5), new BigDecimal("3.10"), new BigDecimal("3.30"), "HIGH"
            ));
            indicatorValueRepository.save(new IndicatorValue(
                cpi, us, LocalDate.now().minusMonths(4), new BigDecimal("3.20"), new BigDecimal("3.10"), "HIGH"
            ));
            indicatorValueRepository.save(new IndicatorValue(
                cpi, us, LocalDate.now().minusMonths(3), new BigDecimal("3.40"), new BigDecimal("3.20"), "HIGH"
            ));
            indicatorValueRepository.save(new IndicatorValue(
                cpi, us, LocalDate.now().minusMonths(2), new BigDecimal("3.30"), new BigDecimal("3.40"), "HIGH"
            ));
            indicatorValueRepository.save(new IndicatorValue(
                cpi, us, LocalDate.now().minusMonths(1), new BigDecimal("3.40"), new BigDecimal("3.30"), "HIGH"
            ));
            indicatorValueRepository.save(new IndicatorValue(
                ppi, eu, LocalDate.now().minusMonths(5), new BigDecimal("0.80"), new BigDecimal("1.10"), "MEDIUM"
            ));
            indicatorValueRepository.save(new IndicatorValue(
                ppi, eu, LocalDate.now().minusMonths(4), new BigDecimal("0.70"), new BigDecimal("0.80"), "MEDIUM"
            ));
            indicatorValueRepository.save(new IndicatorValue(
                ppi, eu, LocalDate.now().minusMonths(3), new BigDecimal("1.10"), new BigDecimal("0.70"), "MEDIUM"
            ));
            indicatorValueRepository.save(new IndicatorValue(
                gdp, uk, LocalDate.now().minusMonths(2), new BigDecimal("0.40"), new BigDecimal("0.20"), "HIGH"
            ));
            indicatorValueRepository.save(new IndicatorValue(
                rate, us, LocalDate.now().minusMonths(1), new BigDecimal("5.50"), new BigDecimal("5.50"), "HIGH"
            ));
            indicatorValueRepository.save(new IndicatorValue(
                pmi, cn, LocalDate.now().minusMonths(1), new BigDecimal("50.80"), new BigDecimal("50.10"), "MEDIUM"
            ));

            releaseEventRepository.save(new ReleaseEvent(
                cpi, us, LocalDateTime.now().plusDays(1).withHour(15).withMinute(30), "SCHEDULED", "BLS"
            ));
            releaseEventRepository.save(new ReleaseEvent(
                ppi, eu, LocalDateTime.now().plusDays(2).withHour(12).withMinute(0), "SCHEDULED", "Eurostat"
            ));
            releaseEventRepository.save(new ReleaseEvent(
                gdp, uk, LocalDateTime.now().plusDays(4).withHour(9).withMinute(0), "SCHEDULED", "ONS"
            ));
            releaseEventRepository.save(new ReleaseEvent(
                rate, us, LocalDateTime.now().plusDays(6).withHour(21).withMinute(0), "SCHEDULED", "Federal Reserve"
            ));

            watchlistItemRepository.save(new WatchlistItem(analyst, cpi));
            watchlistItemRepository.save(new WatchlistItem(analyst, rate));

            alertRuleRepository.save(new AlertRule(
                analyst, cpi, "GREATER_THAN", new BigDecimal("3.50"), true
            ));
            alertRuleRepository.save(new AlertRule(
                analyst, ppi, "GREATER_THAN", new BigDecimal("1.00"), true
            ));

            watchlistItemRepository.save(new WatchlistItem(admin, ppi));
        };
    }
}
