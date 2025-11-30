import { ArrowLeft, BotIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "../ui/button";

const Header = ({documentTitle}: {documentTitle:string}) => {
  return (
    <div className="bg-background flex items-center justify-between py-4 border-b border-border px-4">
      <div className="flex items-center space-x-4">
        <div className="p-3 rounded-full bg-rose-500 text-center">
          <BotIcon className="w-4 h-4 text-accent" />
        </div>
        <div className="flex flex-col">
          <h3 className=" text-lg font-semibold tracking-tight">
            {documentTitle}
          </h3>
          <p className=" text-sm text-rose-500 font-medium">
            Chat with Ai assitant
          </p>
        </div>
      </div>
      <Link href={"/"}>
      <Button variant={"outline"} className=" border border-rose-200 text-rose-600">
        <ArrowLeft className="w-4 h-4 mr-2"/>
        Back to Dashboard
      </Button>
      </Link>
    </div>
  );
};

export default Header;
