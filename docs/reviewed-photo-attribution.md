# Photo attribution

Use actual available public photos of the exact facility. Use `source` for the
public item or credit page, `publisher` for the credited creator or publisher,
and `caption` for the title and archive year where relevant. When the source
provides a licence, set `license` to its exact name and HTTPS URL; do not
invent a licence or require an affirmative licence entry for every venue photo.

Use the reviewed original when possible. If using a cropped or adapted image,
identify the change in the caption and comply with the applicable licence.
Set `cover: false` on licensed gallery-only items so the publisher won't
make them uncredited directory thumbnails when the current photo is absent.

Publish web attribution support before adding dependent photos. Older iOS
catalogue decoders ignore the optional licence object and already display
the caption and linked creator on both photo screens. Include the licence
name in the archive caption until clients with the direct licence link are
available. Follow any stricter asset-specific attribution requirements.
