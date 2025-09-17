"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Upload, Plus, Trash2, AlertCircle } from "lucide-react";

export default function EditSociety({ params: paramsPromise }) {
  const router = useRouter();
  const params = React.use(paramsPromise);
  const societyId = params.id;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [events, setEvents] = useState([]);
  const [presidentList, setPresidentList] = useState([]);

  const [society, setSociety] = useState({
    id: "",
    name: "",
    description: "",
    short_description: "",
    image: "",
    category: "",
    theme_color: "#1e1e1e",
    events: [],
    president_list: [],
  });

  useEffect(() => {
    fetchSociety();
  }, [societyId]);

  const fetchSociety = async () => {
    try {
      const res = await fetch(`/api/societies/${societyId}`);
      if (!res.ok) {
        throw new Error("Failed to fetch society");
      }
      const data = await res.json();

      setSociety(data);
      setEvents(data.events || []);
      setPresidentList(data.president_list || []);
      if (data.image) {
        setImagePreview(data.image);
      }

      setLoading(false);
    } catch (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const uploadImageToImgbb = async (file) => {
    const formData = new FormData();
    formData.append("image", file);

    const res = await fetch(
      "https://api.imgbb.com/1/upload?key=0035f29ef2ddb2862584cd5114e4a7ee",
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await res.json();
    if (!data.success) throw new Error("Failed to upload image");

    return data.data.url;
  };

  const addEvent = () => {
    setEvents([
      ...events,
      { name: "", venue: "", start_date: "", end_date: "" },
    ]);
  };

  const updateEvent = (index, field, value) => {
    const updatedEvents = [...events];
    updatedEvents[index][field] = value;
    setEvents(updatedEvents);
  };

  const removeEvent = (index) => {
    setEvents(events.filter((_, i) => i !== index));
  };

  const addPresident = () => {
    setPresidentList([...presidentList, { name: "", contact: "", role: "" }]);
  };

  const updatePresident = (index, field, value) => {
    const updatedList = [...presidentList];
    updatedList[index][field] = field === "role" ? value.toLowerCase() : value;
    setPresidentList(updatedList);
  };

  const removePresident = (index) => {
    setPresidentList(presidentList.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Upload image if a new one is selected
      let imageUrl = society.image;
      if (imageFile) {
        imageUrl = await uploadImageToImgbb(imageFile);
      }

      // Prepare final data
      const updatedSociety = {
        ...society,
        image: imageUrl,
        events: events,
        president_list: presidentList,
      };

      // Submit to our API
      const res = await fetch(`/api/societies/${societyId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedSociety),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to update society");
      }

      router.push("/admin/societies");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white p-4 sm:p-6 lg:p-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-2xl font-bold mb-6">Loading...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="font-sans min-h-screen bg-black text-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">
          Edit Society: {society.name}
        </h1>

        {error && (
          <div className="mb-4 p-4 bg-red-900/50 border border-red-500 rounded-lg flex items-center gap-2">
            <AlertCircle className="text-red-500" size={20} />
            <p className="text-red-200">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">Basic Information</h2>

            <div>
              <label className="block text-sm font-medium mb-1">
                Society ID
              </label>
              <input
                type="text"
                value={society.id}
                disabled
                className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 opacity-50"
              />
              <p className="mt-1 text-xs text-gray-400">
                ID cannot be changed after creation
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Name *</label>
              <input
                type="text"
                value={society.name}
                onChange={(e) =>
                  setSociety({ ...society, name: e.target.value })
                }
                className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Short Description *
              </label>
              <input
                type="text"
                value={society.short_description}
                onChange={(e) =>
                  setSociety({ ...society, short_description: e.target.value })
                }
                className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Full Description
              </label>
              <textarea
                value={society.description}
                onChange={(e) =>
                  setSociety({ ...society, description: e.target.value })
                }
                rows={4}
                className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Category *
              </label>
              <input
                type="text"
                value={society.category}
                onChange={(e) =>
                  setSociety({ ...society, category: e.target.value })
                }
                className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2"
              />
            </div>
          </section>

          {/* Image Upload */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">Society Image</h2>
            <div className="border-2 border-dashed border-gray-800 rounded-lg p-4">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="imageUpload"
              />
              <label
                htmlFor="imageUpload"
                className="cursor-pointer flex flex-col items-center justify-center gap-2"
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-48 object-contain rounded-lg"
                  />
                ) : (
                  <Upload className="text-gray-400" size={24} />
                )}
                <span className="text-sm text-gray-400">
                  Click to upload new image
                </span>
              </label>
            </div>
          </section>

          {/* Events */}
          <section className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Events</h2>
              <button
                type="button"
                onClick={addEvent}
                className="text-sm bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded-lg flex items-center gap-2"
              >
                <Plus size={16} />
                Add Event
              </button>
            </div>

            {events.map((event, index) => (
              <div key={index} className="p-4 bg-gray-900 rounded-lg space-y-3">
                <div className="flex justify-between items-start">
                  <h3 className="text-sm font-medium">Event {index + 1}</h3>
                  <button
                    type="button"
                    onClick={() => removeEvent(index)}
                    className="text-red-500 hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={event.name}
                    onChange={(e) => updateEvent(index, "name", e.target.value)}
                    placeholder="Event Name"
                    className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1"
                  />
                  <input
                    type="text"
                    value={event.venue}
                    onChange={(e) =>
                      updateEvent(index, "venue", e.target.value)
                    }
                    placeholder="Venue"
                    className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1"
                  />
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor={`start-${index}`}
                        className="text-sm text-gray-300"
                      >
                        Start Date & Time
                      </label>
                      <input
                        id={`start-${index}`}
                        type="datetime-local"
                        value={event.start_date.replace("Z", "")}
                        onChange={(e) =>
                          updateEvent(index, "start_date", e.target.value)
                        }
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor={`end-${index}`}
                        className="text-sm text-gray-300"
                      >
                        End Date & Time
                      </label>
                      <input
                        id={`end-${index}`}
                        type="datetime-local"
                        value={event.end_date.replace("Z", "")}
                        onChange={(e) =>
                          updateEvent(index, "end_date", e.target.value)
                        }
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </section>

          {/* President List */}
          <section className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">President List</h2>
              <button
                type="button"
                onClick={addPresident}
                className="text-sm bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded-lg flex items-center gap-2"
              >
                <Plus size={16} />
                Add Member
              </button>
            </div>

            {presidentList.map((president, index) => (
              <div key={index} className="p-4 bg-gray-900 rounded-lg space-y-3">
                <div className="flex justify-between items-start">
                  <h3 className="text-sm font-medium">Member {index + 1}</h3>
                  <button
                    type="button"
                    onClick={() => removePresident(index)}
                    className="text-red-500 hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={president.name}
                    onChange={(e) =>
                      updatePresident(index, "name", e.target.value)
                    }
                    placeholder="Name"
                    className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1"
                  />
                  <input
                    type="text"
                    value={president.contact}
                    onChange={(e) =>
                      updatePresident(index, "contact", e.target.value)
                    }
                    placeholder="Contact"
                    className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1"
                  />
                  <input
                    type="text"
                    value={president.role}
                    onChange={(e) =>
                      updatePresident(index, "role", e.target.value)
                    }
                    placeholder="Role"
                    className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1"
                  />
                </div>
              </div>
            ))}
          </section>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2 rounded-lg text-center ${
              loading
                ? "bg-blue-800 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
