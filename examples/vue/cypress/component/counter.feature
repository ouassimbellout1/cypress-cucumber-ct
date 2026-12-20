Feature: Vue counter
  Scenario: Increment the counter
    Given the Vue counter is mounted
    When I increment the counter
    Then the counter displays 1
