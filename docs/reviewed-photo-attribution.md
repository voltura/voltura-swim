# Photo attribution

Only add photos with a verified right to display them. Use `source` for the
public item or credit page, `publisher` for the credited creator, and
`caption` for the title and archive year where relevant. Set `license` to an
object with the exact licence name and HTTPS URL for licensed material.

Use the reviewed original when possible. If an adapted image is permitted,
identify the change in the caption and comply with the applicable licence.
Set `cover: false` on licensed gallery-only items so the publisher won't
make them uncredited directory thumbnails when the current photo is absent.

Publish web attribution support before adding dependent photos. Older iOS
catalogue decoders ignore the optional licence object and already display
the caption and linked creator on both photo screens. Include the licence
name in the archive caption until clients with the direct licence link are
available. Follow any stricter asset-specific attribution requirements.
