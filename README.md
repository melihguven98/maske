# maske

maske is a TypeScript library for reversible masking of personal data in LLM calls. It is meant to replace personal data in a prompt with placeholders such as `[EMAIL_1]` before the text is sent to a model, and to restore the original values in the model's response. The core is language-independent; locale packs add country- and language-specific data types, starting with Turkish (`maske/tr`).

**Status:** early development, not yet published. Nothing here is usable yet.

## License

[MIT](LICENSE)
