const { getKundliDataForUser } = require("../services/S_KundliData");

function serialize(obj) {
  return JSON.parse(
    JSON.stringify(obj, (_key, value) =>
      typeof value === "bigint" ? value.toString() : value
    )
  );
}

module.exports = {
  async fetchUserKundliData(req, res, next) {
    try {
      const { userId } = req.params;
      console.log("Fetching kundli data for userId:", parseInt(userId));

      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }

      const data = await getKundliDataForUser(parseInt(userId));

      return res.json(
        serialize({
          success: true,
          userId,
          data,
        })
      );
    } catch (err) {
      next(err);
    }
  },
};