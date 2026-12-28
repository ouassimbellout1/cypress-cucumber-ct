Feature: Native HTML button
  Scenario: Clicking the button leaves it visible
    Given the button is mounted
    When I click the button
    Then the button remains visible

  Scenario: A new scenario starts with an empty component root
    Given the component root is empty
    And the button is mounted
    Then the button remains visible
