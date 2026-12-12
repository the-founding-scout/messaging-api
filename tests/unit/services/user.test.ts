import mongoose from "mongoose";

import * as friendRequestRepository from "@/repositories/friend-request.js";
import * as friendshipRepository from "@/repositories/friendship.js";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

import * as userRepository from "@/repositories/user.js";
import * as refreshTokenRepository from "@/repositories/refresh-token.js";
import * as userIdentityRepository from "@/repositories/user-identity.js";

import {
  getProfileData,
  updateProfile,
  deleteAccount
} from "@/services/user.js";

vi.mock("@/repositories/friend-request.js", () => ({
  deleteAllByUserId: vi.fn()
}));

vi.mock("@/repositories/friendship.js", () => ({
  deleteAllByUserId: vi.fn()
}));

vi.mock("@/repositories/user.js", () => ({
  findById: vi.fn(),
  findByUsername: vi.fn(),
  updateById: vi.fn(),
  deleteById: vi.fn()
}));

vi.mock("@/repositories/refresh-token.js", () => ({
  deleteByUserId: vi.fn()
}));

vi.mock("@/repositories/user-identity.js", () => ({
  deleteByUserId: vi.fn()
}));

beforeEach(() => {
  vi.resetAllMocks();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("User service", () => {
  const userId = "691234567890123456789012";

  const mockUser = {
    _id: userId,
    id: userId,
    username: "testuser",
    email: "test@example.com",
    displayName: "Test User",
    avatar: null
  };

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("getProfileData", () => {
    it("should return the user's profile", async () => {
      vi.mocked(userRepository.findById).mockResolvedValue(mockUser as never);

      const result = await getProfileData(userId);

      expect(userRepository.findById).toHaveBeenCalledWith(userId);

      expect(result).toEqual({
        id: userId,
        username: "testuser",
        email: "test@example.com",
        displayName: "Test User",
        avatar: null
      });
    });

    it("should throw a 404 error when the user does not exist", async () => {
      vi.mocked(userRepository.findById).mockResolvedValue(null);

      await expect(getProfileData(userId)).rejects.toMatchObject({
        statusCode: 404
      });
    });
  });

  describe("updateProfile", () => {
    it("should update the user's profile", async () => {
      const updatedUser = {
        ...mockUser,
        displayName: "Updated Name"
      };

      vi.mocked(userRepository.findById).mockResolvedValue(mockUser as never);
      vi.mocked(userRepository.updateById).mockResolvedValue(updatedUser as never);

      const result = await updateProfile(userId, {
        displayName: "Updated Name"
      });

      expect(userRepository.updateById).toHaveBeenCalledWith(userId, {
        displayName: "Updated Name"
      });

      expect(result.displayName).toBe("Updated Name");
    });

    it("should throw a 404 error when the user does not exist", async () => {
      vi.mocked(userRepository.findById).mockResolvedValue(null);

      await expect(
        updateProfile(userId, { displayName: "Updated Name" })
      ).rejects.toMatchObject({ statusCode: 404 });

      expect(userRepository.updateById).not.toHaveBeenCalled();
    });

    it("should throw a 409 error when the username is already taken", async () => {
      vi.mocked(userRepository.findById).mockResolvedValue(mockUser as never);
      vi.mocked(userRepository.findByUsername).mockResolvedValue({
        _id: "another-user"
      } as never);

      await expect(
        updateProfile(userId, { username: "takenname" })
      ).rejects.toMatchObject({ statusCode: 409 });

      expect(userRepository.updateById).not.toHaveBeenCalled();
    });

    it("should convert a duplicate username database error into a 409 error", async () => {
      vi.mocked(userRepository.findById).mockResolvedValue(mockUser as never);
      vi.mocked(userRepository.findByUsername).mockResolvedValue(null);

      vi.mocked(userRepository.updateById).mockRejectedValue({
        code: 11000,
        keyPattern: { username: 1 }
      });

      await expect(
        updateProfile(userId, { username: "newname" })
      ).rejects.toMatchObject({ statusCode: 409 });
    });

    it("should propagate unexpected database errors", async () => {
      const databaseError = new Error("Database connection failed");

      vi.mocked(userRepository.findById).mockResolvedValue(mockUser as never);
      vi.mocked(userRepository.updateById).mockRejectedValue(databaseError);

      await expect(
        updateProfile(userId, { displayName: "Updated Name" })
      ).rejects.toThrow("Database connection failed");
    });
  });

  describe("deleteAccount", () => {
    it("should delete all user-related data within a transaction", async () => {
      vi.mocked(userRepository.findById).mockResolvedValue(mockUser as never);

      vi.mocked(refreshTokenRepository.deleteByUserId).mockResolvedValue({} as never);
      vi.mocked(userIdentityRepository.deleteByUserId).mockResolvedValue({} as never);
      vi.mocked(friendRequestRepository.deleteAllByUserId).mockResolvedValue({} as never);
      vi.mocked(friendshipRepository.deleteAllByUserId).mockResolvedValue({} as never);
      vi.mocked(userRepository.deleteById).mockResolvedValue(mockUser as never);

      const session = {
        withTransaction: vi.fn(async (callback: () => Promise<void>) => {
          await callback();
        }),
        endSession: vi.fn().mockResolvedValue(undefined),
      };

      vi.spyOn(mongoose, "startSession").mockResolvedValue(session as never);

      await deleteAccount(userId);

      expect(refreshTokenRepository.deleteByUserId).toHaveBeenCalledWith(userId, session);
      expect(userIdentityRepository.deleteByUserId).toHaveBeenCalledWith(userId, session);
      expect(friendRequestRepository.deleteAllByUserId).toHaveBeenCalledWith(userId, session);
      expect(friendshipRepository.deleteAllByUserId).toHaveBeenCalledWith(userId, session);
      expect(userRepository.deleteById).toHaveBeenCalledWith(userId, session);

      expect(session.withTransaction).toHaveBeenCalledOnce();
      expect(session.endSession).toHaveBeenCalledOnce();
    });

    it("should throw a 404 error when the user does not exist", async () => {
      vi.mocked(userRepository.findById).mockResolvedValue(null);

      const startSessionSpy = vi.spyOn(mongoose, "startSession");

      await expect(deleteAccount(userId)).rejects.toMatchObject({
        statusCode: 404
      });

      expect(startSessionSpy).not.toHaveBeenCalled();

      expect(refreshTokenRepository.deleteByUserId).not.toHaveBeenCalled();
      expect(userIdentityRepository.deleteByUserId).not.toHaveBeenCalled();
      expect(friendRequestRepository.deleteAllByUserId).not.toHaveBeenCalled();
      expect(friendshipRepository.deleteAllByUserId).not.toHaveBeenCalled();
      expect(userRepository.deleteById).not.toHaveBeenCalled();
    });
  });
});
