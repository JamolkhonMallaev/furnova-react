import { Box } from "@mui/material";
import CloudDownloadIcon from "@mui/icons-material/CloudDownload";
import Button from "@mui/material/Button";
import { useGlobals } from "../../hooks/useGlobals";
import { useState } from "react";
import { CustomerUpdateInput } from "../../../lib/types/member";
import { T } from "../../../lib/types/common";
import {
  sweetErrorHandling,
  sweetTopSmallSuccessAlert,
} from "../../../lib/sweetAlert";
import { Messages } from "../../../lib/config";
import MemberService from "../../services/MemberService";

interface SettingsProps {
  imagePreview: string;
  onImageChange: (image: string) => void;
}

export function Settings({ imagePreview, onImageChange }: SettingsProps) {
  const { authMember, setAuthMember } = useGlobals();

  const [memberUpdateInput, setMemberUpdateInput] =
    useState<CustomerUpdateInput>({
      name: authMember?.name ?? "",
      phone: authMember?.phone ?? "",
      address: authMember?.address ?? "",
      description: authMember?.description ?? "",
      image: authMember?.image,
    });

  const memberNickHandler = (e: T) => {
    setMemberUpdateInput({ ...memberUpdateInput, name: e.target.value });
  };

  const memberPhoneHandler = (e: T) => {
    setMemberUpdateInput({ ...memberUpdateInput, phone: e.target.value });
  };

  const memberAddressHandler = (e: T) => {
    setMemberUpdateInput({ ...memberUpdateInput, address: e.target.value });
  };

  const memberDescriptionHandler = (e: T) => {
    setMemberUpdateInput({ ...memberUpdateInput, description: e.target.value });
  };

  const handleSubmitButton = async () => {
    try {
      if (!authMember) throw new Error(Messages.error2);
      if (!memberUpdateInput.name?.trim() || !memberUpdateInput.phone?.trim()) {
        throw new Error(Messages.error3);
      }

      const member = new MemberService();
      const result = await member.updateMember(memberUpdateInput);
      setAuthMember(result);

      await sweetTopSmallSuccessAlert("Modified successfully!", 700);
    } catch (err) {
      console.error(err);
      sweetErrorHandling(err).then();
    }
  };

  const handleImageViewer = (e: T) => {
    const file = e.target.files?.[0] as File | undefined;
    if (!file) return;

    const fileType = file.type;
    const validateImageTypes = ["image/jpg", "image/jpeg", "image/png"];

    if (!validateImageTypes.includes(fileType)) {
      sweetErrorHandling(Messages.error5).then();
    } else {
      setMemberUpdateInput({ ...memberUpdateInput, image: file });
      onImageChange(URL.createObjectURL(file));
    }
  };

  return (
    <Box className="settings">
      <Box className="member-media-frame">
        <img src={imagePreview} alt="Profile preview" className="mb-image" />
        <div className="media-change-box">
          <span>Profile Portrait</span>
          <p>JPG, JPEG, PNG formats only</p>
          <div className="up-del-box">
            <Button component="label">
              <CloudDownloadIcon sx={{ color: "#5C4033" }} />
              <input
                type="file"
                accept="image/jpg,image/jpeg,image/png"
                hidden
                onChange={handleImageViewer}
              />
            </Button>
          </div>
        </div>
      </Box>

      <Box className="input-frame">
        <div className="long-input">
          <label className="spec-label">Full Name / Username</label>
          <input
            className="spec-input mb-nick"
            type="text"
            placeholder={authMember?.name}
            value={memberUpdateInput.name}
            name="name"
            onChange={memberNickHandler}
          />
        </div>
      </Box>

      <Box className="input-frame">
        <div className="short-input">
          <label className="spec-label">Phone Number</label>
          <input
            className="spec-input mb-phone"
            type="text"
            placeholder={authMember?.phone ?? "No phone"}
            value={memberUpdateInput.phone}
            name="phone"
            onChange={memberPhoneHandler}
          />
        </div>
        <div className="short-input">
          <label className="spec-label">Delivery Address</label>
          <input
            className="spec-input mb-address"
            type="text"
            placeholder={authMember?.address ?? "No address"}
            value={memberUpdateInput.address}
            name="address"
            onChange={memberAddressHandler}
          />
        </div>
      </Box>

      <Box className="input-frame">
        <div className="long-input">
          <label className="spec-label">Interior Notes &amp; Bio</label>
          <textarea
            className="spec-textarea mb-description"
            placeholder={authMember?.description ?? "No description"}
            value={memberUpdateInput.description}
            name="description"
            onChange={memberDescriptionHandler}
          />
        </div>
      </Box>

      <Box className="save-box">
        <Button
          variant="contained"
          className="save-changes-btn"
          onClick={handleSubmitButton}
        >
          Save Changes
        </Button>
      </Box>
    </Box>
  );
}
