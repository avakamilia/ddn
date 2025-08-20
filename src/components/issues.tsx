"use client";

// TODO: a lot of this should be able to render server-side too, but I am very lazy with the state
// so I can figure ripping out the guts of these components later on.

import { useState } from "react";
import Image from "next/image";

interface Repository {
  owner: {
    login: string;
    avatar_url: string;
  };
  name: string;
  html_url: string;
  full_name: string;
}

interface SecurityAdvisory {
  severity: string;
  summary: string;
}

interface Alert {
  number: number;
  state: string;
  created_at: string;
  html_url: string;
  repository: Repository;
  security_advisory: SecurityAdvisory;
}

interface DependabotAlerts {
  alerts: Alert[];
}

interface MonthProps {
  month: string;
  alerts: Alert[];
  selectedOrgs: string[];
}

function Month({ month, alerts, selectedOrgs }: MonthProps) {
  alerts = alerts.filter((alert) =>
    selectedOrgs.includes(alert.repository.owner.login)
  );

  if (alerts.length === 0) return null;

  return (
    <section>
      <h2>{month}</h2>
      <ul>
        {alerts.map((alert) => (
          <li key={alert.html_url}>
            <article>
              <h3>
                <a href={alert.html_url}>
                  #{alert.number} {alert.security_advisory.summary}
                </a>
              </h3>
              <span className={`alert ${alert.security_advisory.severity}`}>
                {alert.security_advisory.severity}
              </span>
              <div>
                <Image
                  src={alert.repository.owner.avatar_url}
                  alt={alert.repository.owner.login + " profile picture"}
                />
                <a href={alert.repository.html_url}>
                  {alert.repository.full_name}
                </a>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface FiltersProps {
  orgs: string[];
  selectedOrgs: string[];
  setSelectedOrgs: React.Dispatch<React.SetStateAction<string[]>>;
}

function Filters({ orgs, selectedOrgs, setSelectedOrgs }: FiltersProps) {
  return (
    <fieldset>
      {orgs.map((org) => (
        <div className="nested" key={org}>
          <label>
            <input
              checked={selectedOrgs.includes(org)}
              onChange={({ target: { value, checked } }) => {
                if (!checked)
                  setSelectedOrgs(selectedOrgs.filter((org) => org != value));
                else setSelectedOrgs([...selectedOrgs, value]);
              }}
              type="checkbox"
              value={org}
              id={org}
            />{" "}
            {org}
          </label>
        </div>
      ))}
    </fieldset>
  );
}

export default function Alerts({ alerts }: DependabotAlerts) {
  // node does not support groupBy
  const grouped = alerts.reduce<Record<string, Alert[]>>((acc, alert) => {
    const key = (alert.created_at.match(/\d{4}-\d{2}/) ?? ["No date"])[0];

    const items = acc[key] || [];
    items.push(alert);

    acc[key] = items;

    return acc;
  }, {});

  const orgs = alerts.reduce<string[]>((acc, alert) => {
    const org = alert.repository.owner.login;
    if (acc.includes(org)) return acc;
    return [...acc, org];
  }, []);

  const [selectedOrgs, setSelectedOrgs] = useState<string[]>(orgs);

  // TODO: repo filtering?

  return (
    <>
      <Filters
        orgs={orgs}
        selectedOrgs={selectedOrgs}
        setSelectedOrgs={setSelectedOrgs}
      />
      {Object.entries(grouped).map(([month, alerts]) => (
        <Month
          key={month}
          month={month}
          alerts={alerts!}
          selectedOrgs={selectedOrgs}
        />
      ))}
    </>
  );
}
