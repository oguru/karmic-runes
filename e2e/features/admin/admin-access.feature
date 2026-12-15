Feature: Admin access
  Only the signed-in admin can use admin features. Anyone else is refused and nothing changes. Every admin feature runs the same check, so this is proven once through uploading a photograph, the one admin action that exists today.
  Out of scope: Google sign-in itself (checked by hand), what the admin screens contain, and what a photograph upload accepts or refuses (the uploading a photograph specification).

  Rule: Only a signed-in admin is accepted

    Scenario: Admin who is signed in uploads a photograph
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And Ada Admin is signed in
      When Ada Admin uploads a photograph with its location embedded as the portrait of rune 1
      Then the upload is accepted
      And rune 1 has a portrait

  Rule: Anyone who is not signed in as the admin is refused

    Scenario Outline: Admin whose sign-in is not valid uploads a photograph
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And Ada Admin <situation>
      When Ada Admin uploads a photograph with its location embedded as the portrait of rune 1
      Then the upload is refused as not signed in as the admin
      And rune 1 has no portrait

      Examples:
        | situation                                                          |
        | is not signed in                                                   |
        | has a session that has expired                                     |
        | has a session that has been altered                                |
        | is signed in with a Google account that is not the admin's account |

  Rule: A request that does not come from the admin's own screens is refused even with a valid session

    Scenario Outline: Another website uploads a photograph using the admin's session
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And Ada Admin is signed in
      When <sender> uploads a photograph with its location embedded as the portrait of rune 1 using Ada Admin's session
      Then the upload is refused as not signed in as the admin
      And rune 1 has no portrait

      Examples:
        | sender                                         |
        | a page on another website                      |
        | a script that cannot read the session's secret |

  Rule: A visitor who goes to the admin area is asked to sign in and sees nothing of the admin's

    Scenario: Visitor goes to the admin area without being signed in
      Given rune 4 is a draft with:
        | name         |
        | Hidden Draft |
      And Vera Visitor is not signed in
      When Vera Visitor goes to the admin area
      Then Vera Visitor is asked to sign in
      And "Hidden Draft" is not disclosed
