package com.finmonitor.foundation.repository;

import java.util.List;

import com.finmonitor.entity.model.AlertRule;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AlertRuleRepository extends JpaRepository<AlertRule, Long> {

    List<AlertRule> findByUserId(Long userId);

    void deleteByIdAndUserId(Long id, Long userId);
}
