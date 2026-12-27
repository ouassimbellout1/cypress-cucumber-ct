Feature: Button component
  Scenario: Clicking the button increments the count
    Given the button is mounted
    When I click the button
    Then the count is 5
