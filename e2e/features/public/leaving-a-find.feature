Feature: Leaving a find
  A finder's find is accepted only while submissions are on, while no limit has been reached and when it carries a valid verification. Anything else is refused and nothing is recorded. An accepted find is pending until the admin decides on it (the moderation specification).
  Out of scope: what a find contains and how its fields are checked, photograph processing (the uploading a photograph specification), the find form, the site-wide pause set outside the admin settings, a verification that Cloudflare itself rejects, and the limits on reports.

  Rule: A verified find within the limits is accepted and waits for the admin

    Scenario: Finder leaves a find
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      When Fenn Finder submits a find for rune 1
      Then the find is accepted
      And rune 1 has 1 pending find

  Rule: A find is refused while the rune is not taking finds

    Scenario: Finder leaves a find while submissions are switched off for the whole site
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And submissions are switched off
      When Fenn Finder submits a find for rune 1
      Then the find is refused as submissions are paused
      And rune 1 has no pending finds

    Scenario: Finder leaves a find for a retired rune
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And rune 1 is retired
      When Fenn Finder submits a find for rune 1
      Then the find is refused as the rune takes no finds
      And rune 1 has no pending finds

  Rule: A find is refused once a limit has been reached

    Scenario Outline: Finder leaves a find when <limit>
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And <limit>
      And Fenn Finder submits a find for rune 1
      When Fenn Finder submits a find for rune 1
      Then the find is refused as a limit has been reached
      And Fenn Finder is told when to try again
      And rune 1 has 1 pending find

      Examples:
        | limit                                       |
        | each network is limited to 1 find per hour  |
        | each network is limited to 1 find per day   |
        | each rune is limited to 1 find per day      |
        | the whole site is limited to 1 find per day |

  Rule: A find without a valid verification is refused

    Scenario: Finder leaves a find without a verification
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      When Fenn Finder submits a find for rune 1 without a verification
      Then the find is refused as not verified
      And rune 1 has no pending finds

    Scenario: Finder leaves a find with a verification that was already used
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And Fenn Finder submits a find for rune 1
      When Fenn Finder submits a find for rune 1 with the verification of the previous find
      Then the find is refused as not verified
      And rune 1 has 1 pending find
