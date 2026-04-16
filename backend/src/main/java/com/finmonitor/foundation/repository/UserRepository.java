package com.finmonitor.foundation.repository;

import java.util.Optional;

import com.finmonitor.entity.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);
}
