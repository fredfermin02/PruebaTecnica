import { Profile, IProfileDocument } from "./profile.model";
import { CreateProfileInput, UpdateProfileInput } from "./profile.validation";
import { NotFoundError, ConflictError } from "../../shared/errors";
import { logger } from "../../config";

export interface PaginatedResult {
  data: IProfileDocument[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export class ProfileService {
  async create(input: CreateProfileInput): Promise<IProfileDocument> {
    const existing = await Profile.findOne({ email: input.email }).lean();
    if (existing) {
      throw new ConflictError(
        `Profile with email '${input.email}' already exists`,
      );
    }

    const profile = new Profile(input);
    const saved = await profile.save();
    logger.info("Profile created", {
      profileId: saved._id,
      email: saved.email,
    });
    return saved;
  }

  async getById(id: string): Promise<IProfileDocument> {
    const profile = await Profile.findById(id);
    if (!profile) {
      throw new NotFoundError("Profile", id);
    }
    return profile;
  }

  async list(
    page: number,
    limit: number,
    search?: string,
  ): Promise<PaginatedResult> {
    const filter: Record<string, unknown> = {};

    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const [data, total] = await Promise.all([
      Profile.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Profile.countDocuments(filter),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async update(
    id: string,
    input: UpdateProfileInput,
  ): Promise<IProfileDocument> {
    if (input.email) {
      const existing = await Profile.findOne({
        email: input.email,
        _id: { $ne: id },
      }).lean();
      if (existing) {
        throw new ConflictError(
          `Profile with email '${input.email}' already exists`,
        );
      }
    }

    const profile = await Profile.findByIdAndUpdate(
      id,
      { $set: this.flattenUpdate(input) },
      { new: true, runValidators: true },
    );

    if (!profile) {
      throw new NotFoundError("Profile", id);
    }

    logger.info("Profile updated", { profileId: id });
    return profile;
  }

  async delete(id: string): Promise<void> {
    const result = await Profile.findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundError("Profile", id);
    }
    logger.info("Profile deleted", { profileId: id });
  }
  private flattenUpdate(input: UpdateProfileInput): Record<string, unknown> {
    const flat: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(input)) {
      if (key === "address" && typeof value === "object" && value !== null) {
        for (const [addrKey, addrValue] of Object.entries(value)) {
          flat[`address.${addrKey}`] = addrValue;
        }
      } else {
        flat[key] = value;
      }
    }

    return flat;
  }
}

export const profileService = new ProfileService();
