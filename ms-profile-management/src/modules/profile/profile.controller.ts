import { Request, Response, NextFunction } from "express";
import { profileService } from "./profile.service";
import { generateToken } from "../../middleware";
import { logger } from "../../config";

export class ProfileController {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const profile = await profileService.create(req.body);
      const token = generateToken(String(profile._id), profile.email);

      logger.info("Profile created successfully", {
        profileId: profile._id,
        requestId: req.requestId,
      });

      res.status(201).json({
        success: true,
        data: profile.toJSON(),
        token,
        message: "Profile created successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const profileId = req.user!.profileId;
      const profile = await profileService.getById(profileId);
      res.json({
        success: true,
        data: profile.toJSON(),
      });
    } catch (error) {
      next(error);
    }
  }

  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string | undefined;

      const result = await profileService.list(page, limit, search);

      res.json({
        success: true,
        data: result.data.map((p) => p.toJSON()),
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const profile = await profileService.update(req.params.id, req.body);
      res.json({
        success: true,
        data: profile.toJSON(),
        message: "Profile updated successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await profileService.delete(req.params.id);
      res.status(200).json({
        success: true,
        message: "Profile deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }
}

export const profileController = new ProfileController();
