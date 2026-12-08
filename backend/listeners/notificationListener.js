const parcelEvents = require('../events/parcelEvents');

let registered = false;

function registerNotificationListener() {
  if (registered) return;
  registered = true;

  parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
    try {
      console.log(
        `[NOTIFY] start ${new Date().toISOString()} | trackingId=${trackingId} destination=${destinationCity} email=${customerEmail}`
      );
      await new Promise((resolve) => setTimeout(resolve, 2000));
      console.log(
        `[NOTIFY] done  ${new Date().toISOString()} | trackingId=${trackingId}`
      );
    } catch (err) {
      console.error(`[NOTIFY] error ${new Date().toISOString()} |`, err.message);
    }
  });
}

module.exports = registerNotificationListener;
