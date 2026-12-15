Feature: Visiting a rune
  A visitor who opens a rune's address sees its story and its journey. A draft, or a number that was never issued, cannot be found.
  Out of scope: finds awaiting the admin's decision, retired runes, address redirects and photographs.

  Rule: A published rune shows its story and journey

    Scenario: Visitor opens a published rune
      Given rune 1 is published with:
        | name         | tagline                     | lore                                |
        | Moss Whisper | Listens to the quiet places | Painted on a wet October afternoon. |
      And rune 1 has the traits:
        | label     | value                     |
        | Blessing  | Gentle luck on long walks |
        | Alignment | Chaotic Good              |
      And rune 1 has these approved chapters:
        | type     | place                      | comment                    |
        | released | Bandstand, Greenfield Park |                            |
        | found    | Library steps              | Found it on my way to work |
      When Vera Visitor goes to rune 1
      Then the rune page shows:
        | name         | tagline                     | lore                                |
        | Moss Whisper | Listens to the quiet places | Painted on a wet October afternoon. |
      And the rune's traits include:
        | label     | value                     |
        | Blessing  | Gentle luck on long walks |
        | Alignment | Chaotic Good              |
      And the journey includes these chapters:
        | type     | place                      | comment                    |
        | released | Bandstand, Greenfield Park |                            |
        | found    | Library steps              | Found it on my way to work |

  Rule: A rune that is not published cannot be found

    Scenario: Visitor opens a draft rune
      Given rune 4 is a draft with:
        | name         |
        | Hidden Draft |
      When Vera Visitor goes to rune 4
      Then the rune cannot be found
      And "Hidden Draft" is not disclosed
    Scenario: Visitor opens a number that was never issued
      Given rune 9999 has never been issued
      When Vera Visitor goes to rune 9999
      Then the rune cannot be found