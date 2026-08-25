export function toUserDto(row: any) {
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    englishLevel: row.english_level,
    learningGoal: row.learning_goal,
    nativeLanguage: row.native_language,
    country: row.country,
    preferredTime: row.preferred_time,
    bio: row.bio,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toConnectionDto(row: any) {
  return {
    id: row.id,
    senderId: row.sender_id,
    receiverId: row.receiver_id,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    ...(row.sender_name
      ? {
          sender: {
            id: row.sender_id,
            name: row.sender_name,
            username: row.sender_username,
            englishLevel: row.sender_english_level,
            learningGoal: row.sender_learning_goal,
            nativeLanguage: row.sender_native_language,
            country: row.sender_country,
            preferredTime: row.sender_preferred_time,
            bio: row.sender_bio,
          },
        }
      : {}),
    ...(row.receiver_name
      ? {
          receiver: {
            id: row.receiver_id,
            name: row.receiver_name,
            username: row.receiver_username,
            englishLevel: row.receiver_english_level,
            learningGoal: row.receiver_learning_goal,
            nativeLanguage: row.receiver_native_language,
            country: row.receiver_country,
            preferredTime: row.receiver_preferred_time,
            bio: row.receiver_bio,
          },
        }
      : {}),
  };
}
