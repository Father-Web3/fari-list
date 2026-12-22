# Adding a rule

1. **Check that it is needed.** Turn on EasyList and EasyPrivacy, turn this list off, and reload the page. If the ad is already gone, no rule is needed.
2. **Block the request if you can, hide the element if you can't.** Tie the rule to the site unless the address is only ever used for ads.
3. **Use plain syntax.** No `##+js()`, `:has-text()` or `:upward()`, so the rule works in every blocker.
4. **Add the address to `tests/requests.json`.** Put the ad under `block`. If the rule comes close to something people need, such as the film or the player, put that under `allow`.
5. **Play the film.** For video ads, check that the film still starts with the ad blocked.
6. **Update the version at the top of `fari-list.txt`.** `! Version:` is today's date and a number: `2026.12.22.3` is the third version of 22 December 2026. It has to go up whenever the filters change, never down, and must not be ahead of today. `! Last modified:` is the same day, as in `22 Dec 2026`. To undo a change, put the old filters back under a new, higher version.

Run the checks:

```
npm ci --ignore-scripts
npm run lint
npm test
```

## Adding a scam site

Put it in the scam section, with two lines:

```
||fake-bank.example^
||fake-bank.example^$document
```

The first blocks its files, and the second stops visits. Name the exact address of the scam. A whole ending such as `com.ge`, a site of the Georgian government or a very well-known site is refused, and so are more than 20 new scam sites in one change. `$document` and `$all` have no other use in this list. A filter that blocks a whole ending or a whole very well-known site, such as `||google.com^`, is refused everywhere, unless `$domain=` names the pages it is for.

## What stays out

- **Movie players**, even backup ones, such as `stravers.live`, `vsembed.ru` and `vidsrc`. On chaujeqi.net, for example, `stravers.live` is the Russian version of the film. Block the ad inside the player instead.
- **Hacked but real businesses.** Big threat feeds list dozens of `.ge` addresses, and many are ordinary businesses. Only sites that pretend to be someone else belong in the scam section.
- **Cookie, age and security notices.**

## If a film site changes address

Add the new address next to the old one in the `##` rules and in the `domain=` lists.
