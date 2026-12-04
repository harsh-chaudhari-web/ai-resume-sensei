import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ResumeInfoContext } from "@/context/ResumeInfoContext";
import React, { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import GlobalApi from "./../../../../../service/GlobalApi";
import { Brain, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { AIChatSession } from "./../../../../../service/AIModal";

const prompt =
  "Job Title: {jobTitle} , Depends on job title give me list of  summery for 3 experience level, Mid Level and Freasher level in 3 -4 lines in array format, With summery and experience_level Field in JSON Format";
function Summery({ enabledNext }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const [summery, setSummery] = useState();
  const [loading, setLoading] = useState(false);
  const params = useParams();
  const [aiGeneratedSummeryList, setAiGenerateSummeryList] = useState();
  useEffect(() => {
    summery &&
      setResumeInfo({
        ...resumeInfo,
        summery: summery,
      });
  }, [summery]);

  const GenerateSummeryFromAI = async () => {
    setLoading(true);
    const PROMPT = prompt.replace("{jobTitle}", resumeInfo?.jobTitle);
    console.log(PROMPT);

    try {
      const result = await AIChatSession.sendMessage(PROMPT);
      const responseText = await result.response.text(); // Awaiting text()
      console.log("AI Response:", responseText);
      const parsedData = JSON.parse(responseText);

// Support both a top-level array and { summaries: [...] }
const summaries = Array.isArray(parsedData)
    ? parsedData
    : parsedData?.summaries;

if (Array.isArray(summaries)) {
    setAiGenerateSummeryList(summaries);
} else {
    console.error("Invalid AI response format:", parsedData);
    toast("Unexpected AI response format.");
}

    //   below is old parse code section which is failing so replacing from const to if else } with new which above this cmt 12 oct 2026
      // Parse the JSON safely
    //   const parsedData = JSON.parse(responseText);

      // Extract the array from the `summaries` field
    //   if (Array.isArray(parsedData.summaries)) {
    //     setAiGenerateSummeryList(parsedData.summaries); // ✅ Corrected line
    //   } else {
    //     console.error(
    //       "AI Response does not contain a valid summaries array:",
    //       parsedData,
    //     );
    //     toast("Unexpected AI response format.");
    //   }
    } catch (error) {
      console.error("Error parsing AI response:", error);
      toast("Failed to generate summary from AI.");
    } finally {
      setLoading(false);
    }
  };

  const onSave = (e) => {
    e.preventDefault();

    setLoading(true);
    const data = {
      data: {
        summery: summery,
      },
    };
    GlobalApi.UpdateResumeDetail(params?.resumeId, data).then(
      (resp) => {
        console.log(resp);
        enabledNext(true);
        setLoading(false);
        toast("Details updated");
      },
      (error) => {
        setLoading(false);
      },
    );
  };
  return (
    <div>
      <div className="p-5 shadow-lg rounded-lg border-t-primary border-t-4 mt-10">
        <h2 className="font-bold text-lg">Summery</h2>
        <p>Add Summery for your job title</p>

        <form className="mt-7" onSubmit={onSave}>
          <div className="flex justify-between items-end">
            <label>Add Summery</label>
            <Button
              variant="outline"
              onClick={() => GenerateSummeryFromAI()}
              type="button"
              size="sm"
              className="border-primary text-primary flex gap-2"
            >
              <Brain className="h-4 w-4" /> Generate from AI
            </Button>
          </div>
          <Textarea
            className="mt-5"
            required
            value={summery}
            defaultValue={summery ? summery : resumeInfo?.summery}
            onChange={(e) => setSummery(e.target.value)}
          />
          <div className="mt-2 flex justify-end">
            <Button type="submit" disabled={loading}>
              {loading ? <LoaderCircle className="animate-spin" /> : "Save"}
            </Button>
          </div>
        </form>
      </div>

      {aiGeneratedSummeryList && (
        <div className="my-5">
          <h2 className="font-bold text-lg">Suggestions</h2>
          {aiGeneratedSummeryList?.map((item, index) => (
            <div
              key={index}
              onClick={() => setSummery(item?.summary)}
              className="p-5 shadow-lg my-4 rounded-lg cursor-pointer"
            >
              <h2 className="font-bold my-1 text-primary">
                Level: {item?.experience_level}
              </h2>
              <p>{item?.summary}</p>
            </div>
          ))}
        </div>
      )}

      {/* fix for above map code */}
      {/* {Array.isArray(aiGeneratedSummeryList) ? (
  aiGeneratedSummeryList.map((summary, index) => (
    <div key={index}>
      <p>{summary.summery}</p>
      <p>Experience Level: {summary.experience_level}</p>
    </div>
  ))
) : (
  <p>No summaries available.</p>
)} */}
    </div>
  );
}

export default Summery;
