import {exactPanorama} from "./fi-panorama-identity134.mjs";

// The named Savottasauna cover is a small historic log sauna and is still
// embedded on the current operator's homepage. The three other legacy
// photo records explicitly identify Savotta / smoke sauna in their source
// filenames and catalogue captions; none identifies the distinct Panorama.
// No verified Panorama image was found. Keep independent images untouched.
export const retiredPanoramaPhotos=[
  {url:"https://www.ronola.fi/wp-content/uploads/2024/12/Ronolan-savottasauna-talvi-scaled.jpg",source:"https://www.ronola.fi/",publisher:"Rönölä",caption:"Bastu",cover:true},
  {url:"https://www.ronola.fi/wp-content/uploads/2024/10/Ronola_savottasauna_lauteet-scaled.jpg",source:"https://www.ronola.fi/",publisher:"Rönölä",caption:"Rönölän savusaunan lauteet ja kiuas, Kolari",cover:false},
  {url:"https://www.ronola.fi/wp-content/uploads/2025/06/Ronola_savottasauna_kesa_ranta-scaled.jpg",source:"https://www.ronola.fi/",publisher:"Rönölä",caption:"Rönölän savottasauna ja ranta kesällä, Kolari",cover:false},
  {url:"https://www.ronola.fi/wp-content/uploads/2024/12/Ronolan-savottasauna-avanto-revontulet-scaled.jpg",source:"https://www.ronola.fi/",publisher:"Rönölä",caption:"Rönölän savusaunan avanto revontulten alla, Kolari",cover:false},
];
export const panoramaPhotoEvidence={
  reviewedAt:"2027-01-02T02:20:07.503Z",
  source:"https://www.ronola.fi/",
  digest:"a3166417489c23f74687ff3f3c5428dba64182f1ae36ee540150c81bd05cbf02",
};
export function retireMisidentifiedPanoramaPhotos(catalogue,checkedAt){
  if(catalogue.market!=="fi"||!(Date.parse(checkedAt)>=Date.parse(panoramaPhotoEvidence.reviewedAt)))return false;
  let changed=false;
  for(const f of catalogue.facilities)for(const s of f.sections){
    if(!exactPanorama(f,s)||!Array.isArray(s.photos))continue;
    const kept=s.photos.filter(p=>!retiredPanoramaPhotos.some(old=>Object.keys(p).length===Object.keys(old).length&&Object.keys(old).every(k=>p[k]===old[k])));
    if(kept.length!==s.photos.length){s.photos=kept;changed=true;}
  }
  return changed;
}
