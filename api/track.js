import axios from "axios";
import * as cheerio from "cheerio";

export default async function handler(req, res) {
  try {
    const { awb } = req.query;

    if (!awb) {
      return res.status(400).json({
        success: false,
        error: "AWB required",
      });
    }

    const response = await axios.get(`https://courierupdates.com/?awb=${awb}`);

    const $ = cheerio.load(response.data);

    const tracking = {
      success: true,

      provider: {
        name: "courierupdates",
      },

      shipment: {
        awb: "",
        courier: "",
        status: "",
        orderNumber: "",
        orderDate: "",
        expectedDelivery: "",
        lastUpdated: "",
      },

      trackingEvents: [],
    };

    tracking.shipment.status = $("#ostatustxt").first().text().trim();

    tracking.shipment.lastUpdated = $("#orderstatuss div")
      .first()
      .text()
      .replace("Last updated on", "")
      .trim();

    $(".title").each((i, el) => {
      const label = $(el).text().trim();
      const value = $(el).next(".content").text().trim();

      switch (label) {
        case "Order Date":
          tracking.shipment.orderDate = value;
          break;

        case "Order No":
          tracking.shipment.orderNumber = value;
          break;

        case "Tracking ID":
          tracking.shipment.awb = value;
          break;

        case "Courier":
          tracking.shipment.courier = value;
          break;
      }
    });

    $(".timeline-1 .event").each((i, el) => {
      tracking.trackingEvents.push({
        status: $(el).find("h6").text().trim(),
        timestamp: $(el).find(".time").text().trim(),
        location: $(el).find(".location").text().trim(),
        details: $(el).find(".details").text().trim(),
      });
    });

    return res.status(200).json(tracking);
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}
