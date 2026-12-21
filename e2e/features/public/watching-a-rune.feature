Feature: Watching a rune
  A finder who leaves an email address with their find is emailed when someone else finds that rune, once the admin has approved their find, until they stop the emails. The address is never shown to the public.
  Out of scope: the emails themselves (their content, their look and their delivery through Resend, which are checked by hand), how an address is checked, automatic moderation, and the deletion of a rejected find's address when rejected finds are purged.

  Rule: A finder's address is used only once the admin approves their find

    @planned
    Scenario: Finder leaves an email address while the find waits for the admin
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      When Fenn Finder submits a find for rune 1 with:
        | place         | email            |
        | Library steps | fenn@example.com |
      Then the find is accepted
      And rune 1 has no watchers

    @planned
    Scenario: Admin approves a find that came with an email address
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And Ada Admin is signed in
      And Fenn Finder submits a find for rune 1 with:
        | place         | email            |
        | Library steps | fenn@example.com |
      When Ada Admin approves Fenn Finder's find for rune 1
      Then rune 1 has 1 watcher

    @planned
    Scenario: Admin rejects a find that came with an email address
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And Ada Admin is signed in
      And Fenn Finder submits a find for rune 1 with:
        | place         | email            |
        | Library steps | fenn@example.com |
      When Ada Admin rejects Fenn Finder's find for rune 1
      Then rune 1 has no watchers

  Rule: A finder's email address is never shown to the public

    @planned
    Scenario: Visitor opens a rune whose approved find came with an email address
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And Ada Admin is signed in
      And Fenn Finder submits a find for rune 1 with:
        | place         | email            |
        | Library steps | fenn@example.com |
      And Ada Admin approves Fenn Finder's find for rune 1
      When Vera Visitor goes to rune 1
      Then the journey includes these chapters:
        | type  | place         |
        | found | Library steps |
      And "fenn@example.com" is not disclosed

  Rule: The emails about a rune stop only when the watcher confirms

    @planned
    Scenario: Watcher goes to the unsubscribe address in an email without confirming
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And Fenn Finder is watching rune 1
      When Fenn Finder goes to the unsubscribe address in an email about rune 1
      Then Fenn Finder is asked to confirm stopping the emails
      And rune 1 has 1 watcher

    @planned
    Scenario: Watcher stops the emails about a rune
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And Fenn Finder is watching rune 1
      When Fenn Finder stops the emails about rune 1
      Then Fenn Finder is told the emails have stopped
      And rune 1 has no watchers

    @planned
    Scenario: Watcher stops the emails about a rune from their mail app
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And Fenn Finder is watching rune 1
      When Fenn Finder stops the emails about rune 1 from their mail app
      Then rune 1 has no watchers

    @planned
    Scenario: Watcher stops the emails about one rune and still watches another
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And rune 2 is published with:
        | name         |
        | Ember Drift  |
      And Fenn Finder is watching rune 1
      And Fenn Finder is watching rune 2
      When Fenn Finder stops the emails about rune 1
      Then rune 1 has no watchers
      And rune 2 has 1 watcher

  Rule: An unsubscribe address that has been used again changes nothing

    @planned
    Scenario: Watcher uses an unsubscribe address a second time
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And Fenn Finder is watching rune 1
      And Fenn Finder stops the emails about rune 1
      And Fenn Finder is watching rune 1
      When Fenn Finder stops the emails about rune 1 again with the same unsubscribe address
      Then Fenn Finder is told the emails had already stopped
      And rune 1 has 1 watcher
