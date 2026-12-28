Feature: Custom counter renderer
  Scenario: Mount a counter with typed options
    Given the counter is mounted with initial count 4
    When I click the counter
    Then the count is 5

  Scenario: The previous test's counter is disposed
    Given the previous counter is disposed and the root is empty
    And the counter is mounted with initial count 1
    Then the count is 1

  Scenario: Remounting disposes the previous counter within the same test
    Given the counter is mounted with initial count 2
    When I remount the counter with initial count 7
    Then the count is 7
