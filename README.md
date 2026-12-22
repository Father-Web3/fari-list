# 🇬🇪 Fari List · ქართული ფილტრი

ფილტრების სია ქართული საიტებისთვის: ბლოკავს რეკლამას, ვიდეორეკლამას ფილმის წინ, pop-up ფანჯრებს, ტრეკერებს და თაღლითურ საიტებს. მუშაობს **[Fari Guard](https://github.com/Father-Web3/FariGuard)**-ში, uBlock Origin-ში, AdGuard-ში, Adblock Plus-ში, Brave-ში და სხვა ბლოკერებში.

A filter list for Georgian websites. It blocks ads, video ads before films, pop-ups, trackers and scam sites. It works in **[Fari Guard](https://github.com/Father-Web3/FariGuard)**, uBlock Origin, AdGuard, Adblock Plus, Brave and other blockers.

> 🛡️ **Fari List-ს და [Fari Guard](https://github.com/Father-Web3/FariGuard)-ს ერთი ავტორი ჰყავს.** Fari Guard არის რეკლამის ბლოკერი Firefox-ისთვის, Chrome-ისთვის და Edge-ისთვის. [დააყენეთ აქედან](https://github.com/Father-Web3/FariGuard#install).
>
> **Fari List and [Fari Guard](https://github.com/Father-Web3/FariGuard) have the same author.** Fari Guard is an ad blocker for Firefox, Chrome and Edge. [Install it here](https://github.com/Father-Web3/FariGuard#install).

## დამატება · Add it

**[Fari Guard](https://github.com/Father-Web3/FariGuard)**-ში ეს სია უკვე ჩაშენებულია და ჩართულია, არაფრის დამატება არ გჭირდებათ. სხვა ბლოკერებში დაამატეთ ასე:
It is already built into **[Fari Guard](https://github.com/Father-Web3/FariGuard)** and on, so there is nothing to add. In other blockers, add it like this:

**1.** დააკოპირეთ ეს მისამართი · Copy this address:

```
https://raw.githubusercontent.com/Father-Web3/fari-list/main/fari-list.txt
```

**2.** ჩასვით თქვენს ბლოკერში · Paste it into your blocker:

| ბლოკერი · Blocker | სად · Where |
|---|---|
| uBlock Origin | Dashboard → Filter lists → Import → Apply changes |
| AdGuard | Settings → Filters → Custom → Add custom filter |
| Adblock Plus | Settings → Advanced → Add a new filter list via URL |
| Brave | `brave://settings/shields/filters` → Add custom filter lists |

EasyList და EasyPrivacy ჩართული დატოვეთ. ეს სია მხოლოდ იმას ამატებს, რაც მათ აკლიათ.
Keep EasyList and EasyPrivacy on. This list only adds what they miss.

## რას მოიცავს · What it covers

| | |
|---|---|
| რეკლამა · Ads | ambebi.ge, interpressnews.ge, on.ge, ss.ge, myauto.ge, mymarket.ge, jobs.ge, hr.ge, worldsport.ge … |
| ვიდეორეკლამა · Video ads | mykadri, kinolab, adjaranet, srulad, kinoflix / filmx player |
| Pop-up | uyure.net, srulad.net |
| ტრეკერები · Trackers | statline.cc, stat.mykadri … |
| თაღლითობა · Scams | ყალბი „საქართველოს ფოსტა“, „საქართველოს ბანკი“ · fake Georgian Post, Bank of Georgia |

## დამატების მოთხოვნა · Ask for an update

[აირჩიეთ ფორმა](https://github.com/Father-Web3/fari-list/issues/new/choose): რეკლამა არ დაიბლოკა, საიტი აღარ მუშაობს, ან თაღლითური საიტი. ტექნიკური ცოდნა საჭირო არ არის.

[Pick a form](https://github.com/Father-Web3/fari-list/issues/new/choose): an ad got through, a site broke, or a scam site. No technical knowledge needed.

წესი თავად დაწერეთ? გამოგზავნეთ pull request ([CONTRIBUTING.md](CONTRIBUTING.md)). Wrote a rule yourself? Send a pull request ([CONTRIBUTING.md](CONTRIBUTING.md)).

## ლიცენზია · Licence

[GPL-3.0](LICENSE). The scam addresses were picked by hand from [HaGeZi's Threat Intelligence Feeds](https://github.com/hagezi/dns-blocklists) (GPL-3.0).
