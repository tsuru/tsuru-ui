import { FunctionComponent, lazy, Suspense } from "react";
import AppsDashboard from "./apps/AppsDashboard";
import { Route, Routes } from "react-router-dom";
import DatabaseIcon from "../components/services/DatabaseIcon";
import config from "../config";
import Loading from "./Loading";

// The landing page stays in the first chunk. Every other view loads on demand.
const AppView = lazy(() => import("./apps/AppView"));
const AppDeployInfo = lazy(() => import("./apps/AppDeployInfo"));
const EventListView = lazy(() => import("./events/EventListView"));
const EventInfoView = lazy(() => import("./events/EventInfoView"));
const DeployListView = lazy(() => import("./events/DeployListView"));
const JobsDashboard = lazy(() => import("./jobs/JobsDashboard"));
const ServiceInstancesDashboard = lazy(
  () => import("./services/ServiceInstancesDashboard")
);
const RPaaSView = lazy(() => import("./rpaas/RPaaSView"));
const ACLView = lazy(() => import("./acl/ACLView"));
const ACLAddRuleView = lazy(() => import("./acl/ACLAddRuleView"));
const VolumesDashboard = lazy(() => import("./volumes/VolumesDashboard"));
const VolumeView = lazy(() => import("./volumes/VolumeView"));
const GenericServiceInstanceView = lazy(
  () => import("./services/GenericServiceInstanceView")
);
const TokenView = lazy(() => import("./auth/TokenView"));
const TokenListView = lazy(() => import("./auth/TokenListView"));
const ClusterListView = lazy(() => import("./provisioner/ClusterListView"));
const ClusterView = lazy(() => import("./provisioner/ClusterView"));
const PoolListView = lazy(() => import("./provisioner/PoolListView"));
const PoolView = lazy(() => import("./provisioner/PoolView"));
const PlatformListView = lazy(() => import("./provisioner/PlatformListView"));
const UserInfoView = lazy(() => import("./auth/UserInfoView"));
const AppCreateWizard = lazy(() => import("./apps/AppCreateWizard"));
const AppUnitList = lazy(() => import("./apps/AppsUnitList"));
const TeamsListView = lazy(() => import("./auth/TeamsListView"));
const TeamView = lazy(() => import("./auth/TeamView"));
const JobView = lazy(() => import("./jobs/JobView"));
const AppActionView = lazy(() => import("./apps/AppActionView"));
const AppScaleView = lazy(() => import("./apps/AppScaleView"));
const AppEnvVarsView = lazy(() => import("./apps/AppEnvVarsView"));
const AppCNameAddView = lazy(() => import("./apps/AppCNameAddView"));
const AppServiceBindAddView = lazy(
  () => import("./apps/AppServiceBindAddView")
);
const AppVolumeBindAddView = lazy(() => import("./apps/AppVolumeBindAddView"));
const EventCancelView = lazy(() => import("./events/EventCancelView"));

type TsuruRouterProps = {};

const TsuruRouter: FunctionComponent<TsuruRouterProps> = () => {
  const serviceRoutes = [];
  const nonGenericServices = [];

  for (const service of config.services || []) {
    nonGenericServices.push(service.name);

    for (const additionalService of service.additionalServices || []) {
      nonGenericServices.push(additionalService);
    }

    if (service.engine === "rpaas") {
      serviceRoutes.push(
        <Route
          path={`/services/${service.name}`}
          key={`dashboard-${service.name}`}
          element={
            <ServiceInstancesDashboard
              key={`dashboard-view-${service.name}`}
              services={[service.name, ...(service.additionalServices || [])]}
              showPool
              label={service.title}
            />
          }
        />
      );

      serviceRoutes.push(
        <Route
          key={`view-${service.name}`}
          path={`/services/${service.name}/:instanceName`}
          element={<RPaaSView service={service.name} title={service.title} />}
        />
      );

      serviceRoutes.push(
        <Route
          key={`view-tab-${service.name}`}
          path={`/services/${service.name}/:instanceName/:tab`}
          element={<RPaaSView service={service.name} title={service.title} />}
        />
      );
    }

    if (service.engine === "acl") {
      serviceRoutes.push(
        <Route
          path={`/services/${service.name}`}
          key={`dashboard-${service.name}`}
          element={
            <ServiceInstancesDashboard
              key={`dashboard-view-${service.name}`}
              services={[service.name, ...(service.additionalServices || [])]}
              label={service.title}
              iconForInstance={(instance) => {
                return (
                  <DatabaseIcon database={instance.plan_name.split("-")[0]} />
                );
              }}
            />
          }
        />
      );

      serviceRoutes.push(
        <Route
          path={`/services/${service.name}/:instanceName`}
          key={`view-${service.name}`}
          element={<ACLView service={service.name} />}
        />
      );

      serviceRoutes.push(
        <Route
          path={`/services/${service.name}/:instanceName/add`}
          key={`add-rule-${service.name}`}
          element={<ACLAddRuleView service={service.name} />}
        />
      );

      serviceRoutes.push(
        <Route
          path={`/services/${service.name}/:instanceName/:tab`}
          key={`view-tab-${service.name}`}
          element={<ACLView service={service.name} />}
        />
      );
    }
  }

  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={<AppsDashboard />} />
        <Route path="/apps" element={<AppsDashboard />} />
        <Route path="/apps/units" element={<AppUnitList />} />
        <Route path="/apps/_create" element={<AppCreateWizard />} />
        <Route path="/apps/:name" element={<AppView />} />
        {/* The key gives each action its own state, so a confirmed start
            cannot carry over and send a stop. */}
        <Route
          path="/apps/:name/start"
          element={<AppActionView key="start" verb="start" />}
        />
        <Route
          path="/apps/:name/stop"
          element={<AppActionView key="stop" verb="stop" />}
        />
        <Route
          path="/apps/:name/restart"
          element={<AppActionView key="restart" verb="restart" />}
        />
        <Route path="/apps/:name/scale/:process" element={<AppScaleView />} />
        <Route path="/apps/:name/envs" element={<AppEnvVarsView />} />
        <Route path="/apps/:name/cnames/add" element={<AppCNameAddView />} />
        <Route
          path="/apps/:name/services/add"
          element={<AppServiceBindAddView />}
        />
        <Route
          path="/apps/:name/volumes/add"
          element={<AppVolumeBindAddView />}
        />
        {/* Keep this catch-all tab route last among /apps/:name/* routes */}
        <Route path="/apps/:name/:tab" element={<AppView />} />
        <Route
          path="/apps/:app/deploys/:deployID"
          element={<AppDeployInfo />}
        />
        <Route path="/apps/:app/events/:eventID" element={<EventInfoView />} />
        <Route path="/events" element={<EventListView />} />
        <Route path="/events/:eventID/cancel" element={<EventCancelView />} />
        <Route path="/events/:eventID" element={<EventInfoView />} />
        <Route path="/deploys" element={<DeployListView />} />
        <Route path="/jobs" element={<JobsDashboard />} />
        <Route path="/jobs/:id" element={<JobView />} />
        <Route path="/jobs/:id/:tab" element={<JobView />} />
        <Route path="/volumes" element={<VolumesDashboard />} />
        <Route path="/volumes/:volumeID" element={<VolumeView />} />
        {serviceRoutes}

        <Route
          path="/services"
          element={
            <ServiceInstancesDashboard
              excludeServices={nonGenericServices}
              label="Services"
              showServiceName
            />
          }
        />

        <Route
          path="/services/:service/:instanceName"
          element={<GenericServiceInstanceView />}
        />

        <Route
          path="/services/:service/:instanceName/:tab"
          element={<GenericServiceInstanceView />}
        />

        <Route path="/user" element={<UserInfoView />} />
        <Route path="/tokens" element={<TokenListView />} />
        <Route path="/tokens/:id" element={<TokenView />} />

        <Route path="/teams" element={<TeamsListView />} />
        <Route path="/teams/:id" element={<TeamView />} />

        <Route path="/admin/clusters" element={<ClusterListView />} />
        <Route path="/admin/clusters/:id" element={<ClusterView />} />

        <Route path="/admin/pools" element={<PoolListView />} />
        <Route path="/admin/pools/:id" element={<PoolView />} />
        <Route path="/platforms" element={<PlatformListView />} />
      </Routes>
    </Suspense>
  );
};

export default TsuruRouter;
