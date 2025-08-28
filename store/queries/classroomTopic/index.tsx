import build from "next/dist/build";
import { baseApi } from "../base";
import { endpointClassroomTopic } from "@/helpers/enpoints";

export const classroomTopicAPI = baseApi.injectEndpoints ({
    endpoints: (build) => ({
        importTopics : build.mutation<
        {success : boolean},
        {classId : string ; topicIds : {id :string}[]}>({
            query: ({classId, topicIds}) => ({
                url : endpointClassroomTopic.IMPORT_TOPIC.replace("{classroomId}",classId),
                method: "POST",
                body: { TopicIds: topicIds.map(topic => topic.id) },
            }),
        }),
         removeTopicFromClass: build.mutation<
              { success: boolean },
              { classId: string; topicId: string }
            >({
              query: ({ classId, topicId }) => {
                const url = endpointClassroomTopic.REMOVE_TOPIC_FROM_CLASS.replace(
                  "{classroomId}",
                  classId,
                );
                return {
                  url: `${url}?topicId=${topicId}`,
                  method: "DELETE",
                };
              },
            }),
    })
});
export const {
    useImportTopicsMutation,
    useRemoveTopicFromClassMutation,
}= classroomTopicAPI