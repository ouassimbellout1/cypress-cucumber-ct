Feature: Button component
  Scenario: Clicking the button increments the count using an Angular provider
    Given the button is mounted
    When I click the button
    Then the count is 6

  Scenario: Each test starts with a clean component root
    Given the component root is empty
    When the button is mounted
    Then the count is 4

  Scenario: Render an Angular custom element
    Given the Angular custom element is mounted
    When I click the button
    Then the count is 6
