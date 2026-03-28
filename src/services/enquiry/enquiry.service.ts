import moment from "moment";
import { Types, FilterQuery } from "mongoose";

import { ICreateEnquiryPayload, IUserContext } from "../../types/enquiry.types";

import Address from "../../models/user/address.model";
import Enquiry from "../../models/enquiry/enquiry.model";
import { Service } from "../../models/service/service.model";
import Booking from "../../models/booking/booking.model";
import User from "../../models/user/user.model";
import { Notification } from "../../models/notification/notification.model";
import { CopperPipingEnquiry } from "../../models/enquiry/copperpiping.model";

import { handleOldAcEnquiry } from "../../utils/oldAc";
import { sendPushNotification } from "../../utils/notification";

/* ================= TYPES ================= */

interface IServiceLean {
  _id: Types.ObjectId;
  name: string;
}

interface IBookingDoc {
  _id: Types.ObjectId;
}

interface IEnquiryDetails {
  serviceDetails: {
    service_id: Types.ObjectId;
    items: {
      acType: string;
      quantity: number;
    }[];
  }[];
}

interface IEnquiryDoc {
  _id: Types.ObjectId;
  bookingId?: Types.ObjectId;
  details?: IEnquiryDetails;
  status?: string;
  noOfAc?: number;
  save: () => Promise<IEnquiryDoc>;
}

interface ICopperPiping {
  _id: Types.ObjectId;
}

interface IGetEnquiryServiceInput {
  userId: string;
  page: number;
  limit: number;
  search?: string;
  sortField: string;
  sortOrder: 1 | -1;
}

/* ================= CREATE ENQUIRY ================= */

export const createEnquiryService = async (
  body: ICreateEnquiryPayload,
  user: IUserContext,
) => {
  const formattedDate = moment().format("DDMMYYYY");

  const {
    addressId,
    slot,
    date,
    oldAcDetails,
    name,
    subType,
    copperPipingDetails,
    serviceDetails,
    amount,
    order_id,
  } = body;

  const user_id = user?._id;

  if (!user_id) throw new Error("USER_ID_REQUIRED");
  if (!name) throw new Error("NAME_REQUIRED");
  if (!addressId) throw new Error("ADDRESS_REQUIRED");
  if (!slot) throw new Error("SLOT_REQUIRED");
  if (!date || isNaN(new Date(date).getTime())) throw new Error("INVALID_DATE");

  const address = await Address.findById(addressId).lean();
  if (!address) throw new Error("INVALID_ADDRESS");

  const countTotalEnquiry = await Enquiry.countDocuments();
  const enquiryId = `ACDEQ${formattedDate}-${countTotalEnquiry + 1}`;

  const newEnquiry = (await Enquiry.create({
    user_id,
    enquiryId,
    addressDetails: address,
    schedule: {
      slot,
      date: new Date(date),
    },
    type: "QUOTE_REQUEST",
    subType,
    status: "REQUESTED",
  })) as IEnquiryDoc;

  /* -------- OLD AC -------- */
  let oldAcDoc: Record<string, unknown> | null = null;

  if (subType === "OLD_AC") {
    if (!Array.isArray(oldAcDetails) || oldAcDetails.length === 0) {
      throw new Error("OLD_AC_DETAILS_REQUIRED");
    }

    const result = await handleOldAcEnquiry({
      enquiryId: newEnquiry._id,
      oldAcDetails,
    });

    oldAcDoc = result.oldAcDoc.toObject() as unknown as Record<string, unknown>;
    newEnquiry.noOfAc = result.noOfAc;
    await newEnquiry.save();
  }

  /* -------- COPPER -------- */
  let copperPipingData: ICopperPiping | null = null;

  if (subType === "COPPER_PIPING") {
    if (!copperPipingDetails) {
      throw new Error("COPPER_DETAILS_REQUIRED");
    }

    copperPipingData = (await CopperPipingEnquiry.create({
      enquiryId: newEnquiry._id,
      propertyType: copperPipingDetails.propertyType,
      acTypes: copperPipingDetails.acTypes,
      outdoorUnitLocation: copperPipingDetails.outdoorUnitLocation,
      pipeLength: copperPipingDetails.pipeLength,
      additionalNotes: copperPipingDetails.additionalNotes,
      images: copperPipingDetails.images,
    })) as ICopperPiping;
  }

  /* -------- BOOKING -------- */
  let bookingData: IBookingDoc | null = null;

  if (subType === "BOOKING") {
    if (!serviceDetails?.length) {
      throw new Error("SERVICE_DETAILS_REQUIRED");
    }

    if (amount === undefined || isNaN(Number(amount))) {
      throw new Error("INVALID_AMOUNT");
    }

    newEnquiry.details = {
      serviceDetails: serviceDetails.map((service) => ({
        service_id: new Types.ObjectId(service.service_id),
        items: [
          {
            acType: service.acType || "",
            quantity: service.quantity || 1,
          },
        ],
      })),
    };

    newEnquiry.status = "BOOKING_CREATED";
    await newEnquiry.save();

    const bookingId = `ACDOCBK${Date.now()}`;

    const serviceIds = serviceDetails.map(
      (s) => new Types.ObjectId(s.service_id),
    );

    const services = await Service.find({
      _id: { $in: serviceIds },
    })
      .select("name")
      .lean<IServiceLean[]>();

    const serviceMap = new Map(services.map((s) => [s._id.toString(), s.name]));

    const orderItems = serviceDetails.map((item) => ({
      item: `${serviceMap.get(item.service_id.toString()) || ""} ${
        item.acType || ""
      }`.trim(),
      quantity: item.quantity ?? 1,
      price: 0,
    }));

    const istDate = new Date(date).toLocaleDateString("en-CA", {
      timeZone: "Asia/Kolkata",
    });

    bookingData = (await Booking.create({
      user_id,
      bookingId,
      serviceDetails,
      addressDetails: address,
      slot,
      date: new Date(istDate),
      amount: amount.toString(),
      order_id: order_id || "",
      orderItems,
      enquiryId: newEnquiry._id,
    })) as IBookingDoc;

    newEnquiry.bookingId = bookingData._id;
    await newEnquiry.save();
  }

  /* -------- NOTIFICATION -------- */
  const userData = await User.findById(user_id).select("deviceToken name");

  if (userData?.deviceToken) {
    await sendPushNotification(
      userData.deviceToken,
      "Enquiry Created",
      "Your request has been created successfully.",
    );

    await Notification.create({
      userId: user_id,
      title: "Enquiry Created",
      text: "Your request has been created successfully.",
    });
  }

  return {
    enquiry: newEnquiry,
    oldAcDetails: oldAcDoc,
    copperPipingDetails: copperPipingData,
    bookingDetails: bookingData,
  };
};

/* ================= LIST ================= */

export const getEnquiriesByUserService = async ({
  userId,
  page,
  limit,
  search,
  sortField,
  sortOrder,
}: IGetEnquiryServiceInput) => {
  const offset = (page - 1) * limit;

  const matchQuery: FilterQuery<typeof Enquiry> = {
    user_id: new Types.ObjectId(userId),
    type: { $ne: "BOOKING" },
  };

  if (search) {
    matchQuery.$or = [
      { status: { $regex: search, $options: "i" } },
      { subType: { $regex: search, $options: "i" } },
      { type: { $regex: search, $options: "i" } },
      { enquiryId: { $regex: search, $options: "i" } },
    ];
  }

  const enquiries = await Enquiry.aggregate([
    { $match: matchQuery },
    { $sort: { [sortField]: sortOrder } },
    { $skip: offset },
    { $limit: limit },
  ]);

  const totalCount = await Enquiry.countDocuments(matchQuery);

  return {
    enquiries,
    totalCount,
    page,
    limit,
    totalPages: Math.ceil(totalCount / limit),
  };
};

/* ================= GET BY ID ================= */

export const getEnquiryByIdService = async (enquiryId: string) => {
  const enquiryObjectId = new Types.ObjectId(enquiryId);

  const enquiry = await Enquiry.aggregate([
    { $match: { _id: enquiryObjectId } },
  ]);

  return enquiry[0] || null;
};
