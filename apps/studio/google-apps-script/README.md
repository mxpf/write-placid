# Connecting Studio to Google Docs

This optional connection lets Write Placid Studio read and write Google Docs in a folder you choose. It is intended for working drafts in a dedicated folder.

The connection runs through a small Google-hosted script under the owner's account. Studio's server uses a private shared secret to reach it; that secret is not sent to the browser or included in this repository.

Setting it up means choosing the folder, deploying the script with the correct account permissions and matching the private settings on both sides. The [technical reference](TECHNICAL.md) preserves the exact setting names and deployment instructions. Keep the shared secret outside public files.

See the [Studio overview](../README.md) for how this optional connection fits into the editor.
