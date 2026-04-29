import { Portfolio } from "../models/portfolio.model.js";
import axios from "axios";

// cache for getAllCoins
let cachedDataForAllCoins = null;
let lastFetchTimeForAllCoins = null;
const CACHE_DURATION_ForAllCoins = 60 * 1000; // 60 seconds

// cache for summaryAssets prices
let priceCache = {};
let priceCacheTime = null;
const CACHE_DURATION_ForPrices = 60 * 1000; // 60 seconds

const addAsset = async (req, res) => {
  try {
    const { coinId, coinSymbol, coinName, quantity, buyPrice, buyDate, image } = req.body;

    if (!coinId || !quantity || !buyPrice) {
      return res.status(400).send("All fields are required!");
    }

    if (quantity <= 0 || buyPrice <= 0) {
      return res.status(400).send("Invalid quantity or buyPrice");
    }

    const existingAsset = await Portfolio.findOne({
      userId: req.user._id,
      coinId: coinId,
    });

    if (existingAsset) {
      const newQuantity = existingAsset.quantity + quantity;
      const newTotalCost = (existingAsset.quantity * existingAsset.buyPrice) + (quantity * buyPrice);
      const newAvgBuyPrice = newTotalCost / newQuantity;

      existingAsset.quantity = newQuantity;
      existingAsset.buyPrice = parseFloat(newAvgBuyPrice.toFixed(2));

      await existingAsset.save();

      return res.status(200).json({
        message: "Asset updated successfully!",
        data: existingAsset,
      });

    } else {
      const asset = await Portfolio.create({
        userId: req.user._id,
        coinId,
        coinSymbol,
        coinName,
        quantity,
        buyPrice,
        buyDate,
        image,
      });

      return res.status(201).json({
        message: "Asset added successfully!",
        data: asset,
      });
    }

  } catch (error) {
    console.log(error);
    return res.status(500).send("Server Error while adding asset");
  }
};

const getAsset = async (req, res) => {
  try {
    const asset = await Portfolio.find({
      userId: req.user._id,
    });

    if (!asset) {
      return res.status(404).send("Assets not found!");
    }

    return res.status(200).json({
      message: "assets found successfully",
      data: asset,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send("Server Error while getting assets!");
  }
};

const updateAssets = async (req, res) => {
  try {
    const assetId = req.params.id;

    const updatedAsset = await Portfolio.findByIdAndUpdate(
      assetId,
      {
        $inc: {
          quantity: req.body.quantity,
        },
      },
      req.body,
      { returnDocument: "after" }
    );

    if (!updatedAsset) {
      return res.status(404).send("No assets found!");
    }

    return res.status(200).json({
      message: "assets updated successfully",
      data: updatedAsset,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send("Server Error while updating assets");
  }
};

const deleteAssets = async (req, res) => {
  try {
    const assetId = req.params.id;

    console.log(assetId);
    
    const deletedAsset = await Portfolio.findByIdAndDelete(assetId);

    if (!deletedAsset) {
      return res.status(404).send("No Asset Found!");
    }

    return res.status(200).json({
      message: "asset deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send("Server Error while deleting Asset");
  }
};

const summaryAssets = async (req, res) => {
  try {
    const assets = await Portfolio.find({ userId: req.user._id });

    if (!assets.length) {
      return res.status(404).json({ message: "No assets found" });
    }

    const coinIds = assets.map((a) => a.coinId).join(",");

    const now = Date.now();
    const isCacheValid = priceCacheTime && (now - priceCacheTime) < CACHE_DURATION_ForPrices;

    let data;

    if (isCacheValid) {
      console.log("using cached prices for summary");
      data = priceCache;
    } else {
      console.log("fetching fresh prices from CoinGecko");
      const response = await axios.get(
        "https://api.coingecko.com/api/v3/simple/price",
        { params: { ids: coinIds, vs_currencies: "usd" } }
      );
      data = response.data;
      priceCache = data;
      priceCacheTime = Date.now();
    }

    let totalInvested = 0;
    let currentValue = 0;

    const result = assets.map((asset) => {
      const livePrice = data[asset.coinId]?.usd || 0;
      const invested = asset.quantity * asset.buyPrice;
      const current = asset.quantity * livePrice;
      const profit = current - invested;

      totalInvested += invested;
      currentValue += current;

      return {
        _id: asset._id,          // ✅ present
        coinId: asset.coinId,
        coinName: asset.coinName,
        coinSymbol: asset.coinSymbol,
        image: asset.image,
        quantity: asset.quantity,
        buyPrice: asset.buyPrice,
        livePrice,
        invested,
        current,
        profit,
      };
    });

    return res.status(200).json({
      message: "Data fetched successfully",
      data: { totalInvested, currentValue, totalProfit: currentValue - totalInvested, assets: result },
    });

  } catch (error) {
    if (error?.response?.status === 429) {
      console.log("CoinGecko rate limit hit");

      if (Object.keys(priceCache).length > 0) {
        const assets = await Portfolio.find({ userId: req.user._id });

        let totalInvested = 0;
        let currentValue = 0;

        const result = assets.map((asset) => {
          const livePrice = priceCache[asset.coinId]?.usd || 0;
          const invested = asset.quantity * asset.buyPrice;
          const current = asset.quantity * livePrice;
          const profit = current - invested;

          totalInvested += invested;
          currentValue += current;

          return {
            _id: asset._id,        // ✅ now present in fallback too
            coinId: asset.coinId,
            coinName: asset.coinName,
            coinSymbol: asset.coinSymbol,
            image: asset.image,
            quantity: asset.quantity,
            buyPrice: asset.buyPrice,
            livePrice,
            invested,
            current,
            profit,
          };
        });

        return res.status(200).json({
          message: "Showing cached prices — live prices temporarily unavailable",
          data: {
            totalInvested,
            currentValue,
            totalProfit: currentValue - totalInvested,
            assets: result,
          },
        });
      }

      return res.status(429).json({
        message: "Price data temporarily unavailable. Please wait a moment and try again.",
      });
    }

    console.log(error);
    return res.status(500).send("Server Error while getting summary");
  }
};

const getAllCoins = async (req, res) => {
  try {
    const now = Date.now();

    if (
      cachedDataForAllCoins &&
      now - lastFetchTimeForAllCoins < CACHE_DURATION_ForAllCoins
    ) {
      return res.json({
        source: "cache",
        message: "data fetch from cache successfully",
        data: cachedDataForAllCoins,
      });
    }

    const response = await axios.get(
      "https://api.coingecko.com/api/v3/coins/markets",
      {
        params: {
          vs_currency: "usd",
          per_page: 100,
          page: 1,
        },
      }
    );

    cachedDataForAllCoins = response.data;
    lastFetchTimeForAllCoins = now;

    return res.json({
      source: "api",
      message: "data fetch from api successfully",
      data: cachedDataForAllCoins,
    });
  } catch (error) {
    console.log(error);
    if (cachedDataForAllCoins) {
      return res.status(200).json({
        message: "API failed, showing cached data",
        data: cachedDataForAllCoins,
        source: "old cached data",
      });
    }
    return res.status(500).send("Error fetching coins");
  }
};

export {
  addAsset,
  getAsset,
  updateAssets,
  deleteAssets,
  summaryAssets,
  getAllCoins,
};