import Editor from "@/components/core/common/editor/rich-text/editor";
import { BUCKET_TYPE } from "@/settings/bucketType";
import { useDownloadFileQuery } from "@/store/queries/minioStorage";
import { useEffect, useRef } from "react";
import { useFormContext } from "react-hook-form";

export default function LandingPageEditor() {
  const form = useFormContext();
  const landingPageFile = form.watch("landingPageFileName", "");
  const markdownContent = form.watch("landingPageContent", "");

  const isContentEdited = useRef(false);

  const {
    data: markdownData,
    isLoading,
    error: markdownError,
  } = useDownloadFileQuery(
    {
      bucketName: BUCKET_TYPE.CONTESTS,
      objectName: landingPageFile ?? "",
    },
    { skip: !landingPageFile || markdownContent !== "" },
  );

  useEffect(() => {
    if (!landingPageFile || markdownError || markdownContent !== "") {
      return;
    }

    const convertMarkdown = async () => {
      try {
        let textContent = "";

        if (markdownData instanceof Blob) {
          textContent = await markdownData.text();
        } else if (typeof markdownData === "string") {
          textContent = markdownData;
        }

        form.setValue("landingPageContent", textContent || "");
      } catch (error) {
        console.error("Error converting markdown:", error);
        form.setValue("landingPageContent", "");
      }
    };

    convertMarkdown();
  }, [markdownData, landingPageFile]);

  return (
    <div className="p-4">
      <h3 className="mb-2 max-h-32 text-lg font-semibold">
        Landing Page Content
      </h3>
      {isLoading ? (
        <p>Loading markdown content...</p>
      ) : (
        <Editor
          content={markdownContent}
          placeholder="Enter the landing page content here..."
          onChange={(value) => {
            isContentEdited.current = true;
            form.setValue("landingPageContent", value, { shouldDirty: true });
          }}
        />
      )}
      <p className="mt-2 text-sm text-gray-500">Supports Markdown and LaTeX.</p>
    </div>
  );
}
