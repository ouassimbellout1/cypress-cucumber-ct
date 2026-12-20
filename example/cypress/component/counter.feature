Feature: Counter component

  Scenario: Increment the counter
    Given the counter component is mounted
    When I increment the counter
    Then the counter displays 1
