Feature: Moderating a find
  A find, and the photograph that came with it, stays hidden from the public until the admin approves it. A find the admin rejects stays hidden. Every find waits for the admin, as moderation is manual by default.
  Out of scope: how a find is accepted (the leaving a find specification), who may moderate (the admin access specification), the screens the admin reviews finds on, editing a find's text, removing a photograph on its own, automatic moderation, reports, and the purge of rejected finds after 30 days.

  Rule: A find that has not been reviewed is hidden from the public, photograph included

    Scenario: Visitor opens a rune with a find that is waiting for the admin
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And Fenn Finder submits a find for rune 1 with:
        | place         |
        | Library steps |
      When Vera Visitor goes to rune 1
      Then the journey does not include these chapters:
        | type  | place         |
        | found | Library steps |
      And the photograph of Fenn Finder's find for rune 1 is not available to the public

  Rule: A find the admin approves is shown to the public, photograph included

    Scenario: Visitor opens a rune with a find the admin has approved
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And Ada Admin is signed in
      And Fenn Finder submits a find for rune 1 with:
        | place         |
        | Library steps |
      And Ada Admin approves Fenn Finder's find for rune 1
      When Vera Visitor goes to rune 1
      Then the journey includes these chapters:
        | type  | place         |
        | found | Library steps |
      And the photograph of Fenn Finder's find for rune 1 is available to the public

  Rule: A find the admin rejects stays hidden from the public, photograph included

    Scenario: Visitor opens a rune with a find the admin has rejected
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And Ada Admin is signed in
      And Fenn Finder submits a find for rune 1 with:
        | place         |
        | Library steps |
      And Ada Admin rejects Fenn Finder's find for rune 1
      When Vera Visitor goes to rune 1
      Then the journey does not include these chapters:
        | type  | place         |
        | found | Library steps |
      And the photograph of Fenn Finder's find for rune 1 is not available to the public
