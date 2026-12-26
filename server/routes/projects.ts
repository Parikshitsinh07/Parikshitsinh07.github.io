import { Router } from "express";
import { z } from "zod";
import { FEATURED_PROJECTS } from "../data/projects.js";
import { formatZodFieldErrors, sendError } from "../errors.js";

const ProjectsQuerySchema = z
  .object({
    category: z
      .enum([
        "Enterprise Application",
        "Creative Web Development",
        "SaaS Product Concept",
        "Creative Technology",
        "enterprise",
        "creative-web",
        "saas-concept",
        "creative-tech",
      ])
      .optional(),
    status: z.enum(["production", "showcase", "wip", "prototype"]).optional(),
  })
  .strict();

export function createProjectsRouter(): Router {
  const router = Router();

  router.get("/", (req, res) => {
    const parsed = ProjectsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return sendError(
        res,
        400,
        "VALIDATION_ERROR",
        "Invalid project query parameters.",
        formatZodFieldErrors(parsed.error)
      );
    }

    const { category, status } = parsed.data;
    const filtered = FEATURED_PROJECTS.filter((project) => {
      const categoryMatch =
        !category ||
        project.category === category ||
        project.categorySlug === category;
      const statusMatch = !status || project.status === status;
      return categoryMatch && statusMatch;
    });

    return res.status(200).json({
      count: filtered.length,
      projects: filtered,
    });
  });

  return router;
}
