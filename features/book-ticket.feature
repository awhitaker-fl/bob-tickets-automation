Feature: Concert ticket booking

  Scenario: Book a ticket for a concert
    Given I am on the concerts page
    When I get tickets for "Tired of Tires"
    And I wait my turn in the queue
    And I choose an available seat
    And I book the seat with my details
      | name  | Bob Tester            |
      | email | bob.tester@example.com |
      | phone | 07700 900123          |
    Then I should see my booking confirmation with a reference
