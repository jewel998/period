/** Where friends live: a public card and a presence document for each person, and the requests between them. */
export const FRIEND_CARDS = "friend-cards";
export const FRIEND_PRESENCE = "friend-presence";
/** Who her friends are. Only she can read it: a friend never sees who her other friends are. */
export const FRIEND_LISTS = "friend-lists";
export const FRIEND_REQUESTS = "friendRequests";

export const friendCardPath = (uid: string) => `${FRIEND_CARDS}/${uid}`;
export const friendListPath = (uid: string) => `${FRIEND_LISTS}/${uid}`;
export const friendPresencePath = (uid: string) => `${FRIEND_PRESENCE}/${uid}`;
export const friendRequestPath = (id: string) => `${FRIEND_REQUESTS}/${id}`;
