import { Request, Response, NextFunction } from "express";
import { profileQueryService } from "./profile.service";

export class ProfileQueryController {
  async getProfile(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const token = req.headers.authorization?.slice(7) ?? "";
      const profile = await profileQueryService.getProfile(token);

      res.json({
        success: true,
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  }

  async listProfiles(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const token = req.headers.authorization?.slice(7) ?? "";
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string | undefined;

      const result = await profileQueryService.listProfiles(
        token,
        page,
        limit,
        search,
      );

      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

export const profileQueryController = new ProfileQueryController();
