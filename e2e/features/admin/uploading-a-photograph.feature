Feature: Uploading a photograph
  A photograph the admin uploads is re-encoded before it is published and carries none of the details it was taken with. A file that is not a photograph is refused. Every photograph on the site goes through the same processing, so this is proven once here, with a portrait.
  Out of scope: size, dimension and format limits, animation, how much a photograph is compressed, the real Images service (checked by hand before launch), and who may upload (the admin sign-in specification).

  Rule: A photograph is published without the details it was taken with

    Scenario: Admin uploads a photograph that carries its location
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And Ada Admin is signed in
      When Ada Admin uploads a photograph with its location embedded as the portrait of rune 1
      Then every size of the portrait of rune 1 is a WebP image
      And no size of the portrait of rune 1 carries embedded metadata

  Rule: A file that is not a photograph is refused

    Scenario: Admin uploads a text file named like a photograph
      Given rune 1 is published with:
        | name         |
        | Moss Whisper |
      And Ada Admin is signed in
      When Ada Admin uploads a text file named like a photograph as the portrait of rune 1
      Then the upload is refused as not a photograph
      And rune 1 has no portrait
