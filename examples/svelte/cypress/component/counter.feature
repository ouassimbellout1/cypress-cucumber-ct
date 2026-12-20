Feature: Svelte counter
  Scenario: Increment the counter
    Given the Svelte counter is mounted
    When I increment the counter
    Then the counter displays 1
