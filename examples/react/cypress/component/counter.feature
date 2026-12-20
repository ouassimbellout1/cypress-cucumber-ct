Feature: React counter
  Scenario: Increment the counter
    Given the React counter is mounted
    When I increment the counter
    Then the counter displays 1
