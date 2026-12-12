import Friendship from "@/models/Friendship.js";
import { type ClientSession } from "mongoose";



export async function create(user1Id: string, user2Id: string, session?: ClientSession) {
  const [firstId, secondId] = [user1Id, user2Id].sort();

  const friendship = new Friendship({
    user1Id: firstId,
    user2Id: secondId,
  });

  return session
    ? friendship.save({ session })
    : friendship.save();
}

export async function existsBetween(userId: string, otherUserId: string) {
  return Friendship.exists({
    $or: [
      { user1Id: userId, user2Id: otherUserId },
      { user1Id: otherUserId, user2Id: userId },
    ],
  });
}

export async function findAllByUserId(userId: string) {
  return Friendship.find({
    $or: [
      { user1Id: userId },
      { user2Id: userId },
    ],
  })
    .populate("user1Id", "username displayName avatar")
    .populate("user2Id", "username displayName avatar");
}

export async function remove(userId: string, friendId: string) {
  return Friendship.findOneAndDelete({
    $or: [
      { user1Id: userId, user2Id: friendId },
      { user1Id: friendId, user2Id: userId },
    ],
  });
}

export function deleteAllByUserId(userId: string, session?: ClientSession) {
  return Friendship.deleteMany(
    {
      $or: [
        { user1Id: userId },
        { user2Id: userId },
      ],
    },
    session ? { session } : {}
  );
}