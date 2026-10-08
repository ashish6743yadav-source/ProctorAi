import { Card, CardContent } from '@/components/ui/card';
import { ArrowDownIcon, ArrowUpIcon } from 'lucide-react';

type TrendInfo = {
  value: string;
  label: string;
  positive: boolean;
};

type StatsCardProps = {
  title: string;
  value: number;
  icon: React.ElementType;
  bgColor: string;
  iconColor: string;
  trend?: TrendInfo;
};

export default function StatsCard({
  title,
  value,
  icon: Icon,
  bgColor,
  iconColor,
  trend
}: StatsCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-neutral-500 text-sm font-medium">{title}</p>
            <h2 className="text-3xl font-semibold mt-1 text-neutral-800" data-bind="stats.activeExams">
              {value}
            </h2>
          </div>
          <div className={`${bgColor} p-2 rounded-lg`}>
            <Icon className={`h-5 w-5 ${iconColor}`} />
          </div>
        </div>
        
        {trend && (
          <div className="mt-2 text-xs">
            <span className={`${trend.positive ? 'text-green-500' : 'text-red-500'} flex items-center`}>
              {trend.positive ? (
                <ArrowUpIcon className="h-3 w-3 mr-1" />
              ) : (
                <ArrowDownIcon className="h-3 w-3 mr-1" />
              )}
              <span>{trend.value} {trend.label}</span>
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
