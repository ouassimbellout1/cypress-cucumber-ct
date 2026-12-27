Feature: Button component
  Scenario: Clicking the button increments the count
    Given the button is mounted
    When I click the button
    Then the count is 5

  Scenario: Pass strings to the React adapter
    Given I mount markup as React text
    Then the markup is displayed as text

  Scenario: Render raw HTML
    Given I mount markup as HTML
    Then the HTML button is rendered
