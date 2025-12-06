let express = require("express");
let puppeteer = require("puppeteer");
let app = express();

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/index.html");
});

app.post("/getscreenshot", async (req, res) => {
  let url = req.body.url;
  let screenshotType = req.body.screenshotType;
  let outputPath;

  // Fix startsWith
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    url = "https://" + url;
  }

  // URL validation (fixed regex)
  const urlRegex = /^(https?):\/\/[^\s$.?#].[^\s]*$/;
  if (!urlRegex.test(url)) {
    return res.status(400).send("Invalid URL");
  }

  const browser = await puppeteer.launch({
    headless: true,
  });

  const page = await browser.newPage();

  try {
    await page.goto(url, { waitUntil: "networkidle0" });

    if (screenshotType === "pdf") {
      outputPath = Date.now().toString() + "_output.pdf";

      await page.pdf({
        path: outputPath,
        margin: {
          top: "100px",
          bottom: "100px",
          right: "50px",
          left: "50px",
        },
        printBackground: true,
        format: "A4",
      });
    } else {
      // default image
      outputPath = Date.now().toString() + "_output.png";

      await page.screenshot({
        path: outputPath,
        fullPage: true,
      });
    }

    await browser.close();

    res.download(outputPath);
  } catch (error) {
    console.log(error);
    res.status(500).send("An error occurred.");
  }
});

app.listen(4000, () => {
  console.log("app is listining in port 4000");
});
