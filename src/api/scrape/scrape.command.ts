import { Injectable } from "@nestjs/common";
import { Command } from "nestjs-command";
import axios from "axios";
import * as cheerio from "cheerio";
import { CountryRegionData } from "../../utils/constants";
import * as fs from "fs";
import { sleep } from "../../utils/common";

@Injectable()
export class ScrapeCommand {
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  constructor() {}

  @Command({
    command: "import:cities",
    describe: "import cities from d7 endpoint",
  })
  /**
   * Import cities from d7
   * yarn command import:cities
   */
  async importCities() {
    const countryCities = [];
    for (const country of CountryRegionData) {
      const cities = await this._importCitiesFromCountry(country[1]);
      countryCities.push([country[0], country[1], cities]);
    }

    if (!fs.existsSync(`uploads`)) {
      fs.mkdirSync(`uploads`, { recursive: true });
    }

    fs.writeFileSync("uploads/cities.json", JSON.stringify(countryCities));
  }

  async _importCitiesFromCountry(country: string) {
    try {
      const headers = {
        Referer: "https://dash.d7leadfinder.com/app/bulk/",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36",
        Cookie:
          "crisp-client%2Fsession%2F73dafd63-64e9-433b-8a56-f00759f4db48=session_bb8de7bc-7e44-4470-8aa8-0c850fe88e6c; crisp-client%2Fsocket%2F73dafd63-64e9-433b-8a56-f00759f4db48=1; _iub_cs-61085881=%7B%22consent%22%3Atrue%2C%22timestamp%22%3A%222023-08-26T16%3A47%3A21.704Z%22%2C%22version%22%3A%221.50.1%22%2C%22id%22%3A61085881%2C%22cons%22%3A%7B%22rand%22%3A%22b02aba%22%7D%7D; cf_clearance=S99zIY55zLtHCbpW1DXdJlQ5hdJicww0TmiElmKnrt4-1697002257-0-1-1ddb9c8b.61794e3f.eb2c53b6-0.2.1697002257; ssid1=ODEyMjdkZjhiMDFkMmRlNWVmMGZmNWM3ODU1ZDY4MWY; ssid2=ZTQ4ODU2YjEyZTMwMjNjZjJlMWMzYmY0YzZhMTYxYzY",
      };
      const res = await axios.get(`https://dash.d7leadfinder.com/app/bulk/lists/lists.php?country=${country}`, {
        headers,
      });
      if (res.status == 200) {
        const $ = cheerio.load(res.data);
        const data = $("textarea").val();
        let cities = (data as string).split("\n");
        cities = cities.map((c) => c.trim()).filter((i) => i.length > 0);

        console.log(`Fetched: country[${country}]: ${cities.length}`);
        await sleep(500);
        return cities;
      }
      console.error(`country(${country}): error`, res.data);
      return [];
    } catch (e) {
      console.error(`country(${country}): error`, e);
      return [];
    }
  }

  @Command({
    command: "import:geo",
    describe: "import geo ids from LinkedIn",
  })
  /**
   * Import cities from LinkedIn
   * yarn command import:geo
   */
  async importGeo() {
    // for(const country of CountryRegionData) {
    //   // console.log(country[0], country[1], country[2]);
    //   const regions = country[2].split("|");
    //   for(const region of regions) {
    //     const city = region.split("~")[0];
    //     await this._importGeoIdsFromLinkedin(city, country[0]);
    //   }
    // }

    const citiesData = fs.readFileSync("uploads/cities.json");
    const cities = JSON.parse(citiesData.toString());

    const divider = 10;

    const countryCities = {};
    for (let i = 0; i < cities.length; i++) {
      const partIndex = i % divider;
      if (!countryCities[partIndex]) {
        countryCities[partIndex] = [];
      }

      countryCities[partIndex].push(cities[i]);
    }

    const res = await Promise.all(Object.values(countryCities).map((c: any[]) => this._importPart(c)));
    let newCities = [];
    for (const result of res) {
      newCities = newCities.concat(result);
    }

    if (!fs.existsSync(`uploads`)) {
      fs.mkdirSync(`uploads`, { recursive: true });
    }

    fs.writeFileSync("uploads/cities_linkedin.json", JSON.stringify(newCities));
  }

  async _importPart(cities: Array<any>) {
    const countryCities = [];
    for (const country of cities) {
      // console.log(country[0], country[1], country[2]);
      const newRegions = [];
      for (const region of country[2]) {
        const filteredRegion = region.split(",");
        const geo = await this._importGeoIdsFromLinkedin(filteredRegion[0], country[0]);
        if (geo) {
          newRegions.push(`${region}~${geo}`);
        }
      }
      countryCities.push([country[0], country[1], newRegions]);
    }
    return countryCities;
  }

  async _importGeoIdsFromLinkedin(city: string, country: string) {
    try {
      const headers = {
        Referer:
          "https://www.linkedin.com/search/results/COMPANIES/?keywords=real%20estate&origin=SWITCH_SEARCH_VERTICAL&sid=LEX",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36",
        Cookie:
          'li_sugr=f43a9c2b-8ea0-4d1c-a4f5-2dbf9c376883; bcookie="v=2&9494dddd-0a4b-4246-8cc1-e1f6ae82ab27"; bscookie="v=1&202307191941037aa7a263-c413-47dd-87ec-89c6beedcc55AQEh6OVYreUsG-fthbPXE1eb4iKOsRV8"; G_ENABLED_IDPS=google; li_theme=light; li_theme_set=app; _gcl_au=1.1.112593254.1690658195; timezone=America/Los_Angeles; aam_uuid=26049072694469104161240604115615746746; li_rm=AQEBPgSRkGlzvAAAAYtIe1rx-YUUXa5mDLhDPhvahzhomGMxgcaAVYfYhU4Qp0oW2ZKhI9LPji5dzApDFOzK-T_ezRW9b8JwW9HFQ4aoOBYGTQC9NtcTrlPM; visit=v=1&M; g_state={"i_l":1,"i_p":1697735382083}; liap=true; JSESSIONID="ajax:2042168865735627088"; AnalyticsSyncHistory=AQIoEM_da7Y88AAAAYtNz4SCEpE05NCgRpSPUbqtx1lLw8PraLVQtdIUpss0QL-JNMnv77NtyaR0Xyje83Mp1w; lms_ads=AQG3hK0M6PHF3QAAAYtNz4W34r5eezC6_J4wH4LDfjBmyhe5RTNSqHczgzKkEDDgkTrjSiuGmLC-H8to-fPz_W3jYlBNoZqf; lms_analytics=AQG3hK0M6PHF3QAAAYtNz4W34r5eezC6_J4wH4LDfjBmyhe5RTNSqHczgzKkEDDgkTrjSiuGmLC-H8to-fPz_W3jYlBNoZqf; lang=v=2&lang=en-us; AMCVS_14215E3D5995C57C0A495C55%40AdobeOrg=1; SID=7f5dec27-7c04-4e28-9d7f-77261c263485; VID=V_2023_10_22_00_1246539; gpv_pn=www.linkedin.com%2Flegal%2Fl%2Fmarketing-api-terms; s_plt=3.57; s_pltp=www.linkedin.com%2Flegal%2Fl%2Fmarketing-api-terms; s_tp=16507; s_tslv=1697935218310; s_cc=true; AMCV_14215E3D5995C57C0A495C55%40AdobeOrg=-637568504%7CMCIDTS%7C19652%7CvVersion%7C5.1.1%7CMCMID%7C26597476295039841551294976081171380593%7CMCAAMLH-1698540018%7C9%7CMCAAMB-1698540018%7C6G1ynYcLPuiQxYZrsz_pkqfLG9yMXBpb2zX5dvJdYQJzPXImdj0y%7CMCOPTOUT-1697942418s%7CNONE%7CMCCIDH%7C-216315918; s_ips=1182.3333333730698; s_ppv=www.linkedin.com%2Flegal%2Fl%2Fmarketing-api-terms%2C100%2C7%2C16506.3330078125%2C13%2C13; PLAY_SESSION=eyJhbGciOiJIUzI1NiJ9.eyJkYXRhIjp7ImZsb3dUcmFja2luZ0lkIjoiM3lQV2ErZC9USlN1aVVkZGZxRmNOZz09In0sIm5iZiI6MTY5NzkzNzExMSwiaWF0IjoxNjk3OTM3MTExfQ.geQ3Rn_hNhcK3l3MgIudytBx-crQE6qf3XL5XOhr2Wg; li_at=AQEDAUeJyKMFez5WAAABi1TwtdYAAAGLeP051lYADk1LEWiPLiSxfFpyfxgIl7rME0V5C2MFSv_CUGpAMGNKgBYGu_737rDnFOxnQsrBmX4YI49FX4dVU5jZZ8vlA2e-MSuZjJP1Se-yLnP5KZcTmNg5; UserMatchHistory=AQKg3Z0i-RueZQAAAYtVASYRmy5gN1rITkBl3_RjfKCcACYpB6BWtnlmyQND_K_-C8T4PrEBgI7qSkJoCq7K5Wki2bOZ9N4g8aHIMW4P-iaYHjVb8qiIX3vqScp2c18Ap0NE9CPrVA9rXvA6UZWMhOje41ofyHJFKU2D2UIU0NJcBGXhBsDdrX9QBBgBkPZq-H2pI_0W2BgQUWLmjB-94OZUc2waEKdszJt08J6kCIA5mpv-tqeGTQTINCeNEcK40xUT1BOsGHRV9sC2R9XI_wySSykpLoBSA0tVQs_d7-Qa1Wj03YYHOdY-ZJ-iBJSpMVCIiTekpzNEk23StHlYqDQu2lO_mUY; lidc="b=OB31:s=O:r=O:a=O:p=O:g=3688:u=7:x=1:i=1697938240:t=1698006560:v=2:sig=AQHuclt89nh8s1isfav64UK4v45qQdgD"; sdsc=22%3A1%2C1697938245016%7EJAPP%2C0MZkykr1Uq9agSh9gSPCmEYlevi4%3D',
        "Csrf-Token": "ajax:2042168865735627088",
      };
      const res = await axios.get(
        `https://www.linkedin.com/voyager/api/graphql?variables=(keywords:${city},query:(typeaheadFilterQuery:(geoSearchTypes:List(MARKET_AREA,COUNTRY_REGION,ADMIN_DIVISION_1,CITY))),type:GEO)&queryId=voyagerSearchDashReusableTypeahead.024be5960fb1f529612b37fb303b2da3`,
        { headers },
      );
      if (res.status == 200) {
        const locData = res.data.data.searchDashReusableTypeaheadByType;
        const elements = locData.elements;
        if (elements.length != 0) {
          for (const element of elements) {
            if (element.title.text.includes(country)) {
              const target = element.target.geo.entityUrn.replace("urn:li:fsd_geo:", "");
              console.log(city, country, element.title.text, target);
              return target;
            }
          }
        }
      }
    } catch (e) {
      console.error(`country(${country}): error`, e);
    }
    return null;
  }

  @Command({
    command: "data:sort",
    describe: "sort by alphabet",
  })
  /**
   * Import cities from LinkedIn
   * yarn command data:sort
   */
  async sortArray() {
    // for(const country of CountryRegionData) {
    //   // console.log(country[0], country[1], country[2]);
    //   const regions = country[2].split("|");
    //   for(const region of regions) {
    //     const city = region.split("~")[0];
    //     await this._importGeoIdsFromLinkedin(city, country[0]);
    //   }
    // }

    const citiesData = fs.readFileSync("uploads/cities_linkedin.json");
    const cities = JSON.parse(citiesData.toString());

    const newCities = cities.sort((a, b) => (a[0] > b[0] ? 1 : -1));

    if (!fs.existsSync(`uploads`)) {
      fs.mkdirSync(`uploads`, { recursive: true });
    }

    fs.writeFileSync("uploads/cities_linkedin_sort.json", JSON.stringify(newCities));
  }
}
