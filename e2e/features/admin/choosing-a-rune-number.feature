Feature: Choosing a rune's number
  The admin chooses the number a rune will have, because stones are painted and stickered before their pages exist. Only a published or retired rune holds a number, so deleting one frees it.
  Out of scope: the order the numbers are listed in, how far beyond the highest number they are offered, and who may choose (the admin sign-in specification).

  Rule: Only numbers that no published or retired rune has can be chosen

    @planned
    Scenario: Admin starts a new rune
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And rune 2 is published with:
        | name        |
        | Pebble Song |
      And rune 2 is retired
      And Ada Admin is signed in
      When Ada Admin starts a new rune
      Then number 3 can be chosen for it
      And numbers 1 and 2 cannot be chosen for it

    @planned
    Scenario: Admin deletes a published rune
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And Ada Admin is signed in
      When Ada Admin deletes rune 1
      Then number 1 can be chosen for a new rune

  Rule: Publishing a rune takes its chosen number for good

    @planned
    Scenario: Admin publishes a draft whose number another draft also chose
      Given Ada Admin is signed in
      And a draft named "Moss Whisper" that is ready to publish has chosen number 5
      And a draft named "Pebble Song" has chosen number 5
      When Ada Admin publishes "Moss Whisper"
      Then rune 5 is published as "Moss Whisper"
      And "Pebble Song" has not chosen a number
