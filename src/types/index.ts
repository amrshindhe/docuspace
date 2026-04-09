import type { Space, Page, User, SpaceMember } from "@prisma/client";

export type SpaceWithMeta = Space & {
  createdBy: Pick<User, "id" | "name" | "image">;
  _count: { pages: number; members: number };
};

export type PageWithMeta = Page & {
  createdBy: Pick<User, "id" | "name" | "image">;
  children?: PageWithMeta[];
  _count?: { children: number };
};

export type SpaceWithPages = Space & {
  pages: PageWithMeta[];
  members: (SpaceMember & { user: Pick<User, "id" | "name" | "image" | "email"> })[];
};

export type PageTree = PageWithMeta & {
  children: PageTree[];
};

export type DocType = "doc" | "sheet" | "slides";
export type SpaceRole = "admin" | "member" | "viewer";
export type PageStatus = "published" | "draft" | "archived";
